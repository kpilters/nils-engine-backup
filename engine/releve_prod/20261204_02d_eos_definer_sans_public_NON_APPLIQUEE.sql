-- NILS — EOS Production : retrait d’EXECUTE à PUBLIC sur les fonctions SECURITY DEFINER qui écrivent (02d)
-- STATUT : NON APPLIQUÉE. Retour : 20261204_02d_eos_definer_sans_public_RETOUR.sql
-- Produit par engine\mise_en_service\build\generer_02d.js, à partir du CSV Q2 EOS (SHA-256 a78fe6b91bc3a58e4624b97df9a4fcf5cb35be0b2420a735d3dd2215315032bf).
-- Fonctions : 8 traitées ; 0 déclencheurs écartés ; 0 lignes « ecrit_probable » seules, NON traitées.
-- AJUSTÉ (REL-AN, D-489) par engine\releve_prod\build\ajuster_02d_appelants.js : accès nommés supplémentaires à
-- lab_dev, lab_eval_rw (EOS_APPELANTS.csv, SHA-256 98e035e428eab4a249317ab59b916e9373f422faf07c9c339b0d198e92ea1fe3).
-- Ils tenaient leur droit d'exécuter de PUBLIC. Que ces deux rôles appellent CES fonctions n'est PAS établi par le relevé.
-- JAMAIS ESSAYÉ SUR UNE BASE. À relire avant l'avis unique.
begin;

-- 0. Le relevé est encore exact, sinon arrêt sans rien changer
do $$
declare v record; p oid; ecarts text[] := '{}';
begin
  for v in select * from (values
    ('lab_eval.creer_unites_b(text[])', '(defaut)'),
    ('lab_eval.d0_enregistrer(jsonb)', '(defaut)'),
    ('lab_eval.d0_prendre()', '(defaut)'),
    ('lab_eval.p4_enregistrer(jsonb)', '(defaut)'),
    ('lab_eval.p4_prendre(text)', '(defaut)'),
    ('lab_eval.p4q_ecrire_entree(jsonb)', '(defaut)'),
    ('lab_eval.p4q_enregistrer(jsonb)', '(defaut)'),
    ('lab_eval.p4q_prendre(text)', '(defaut)')
  ) as t(s, acl)
  loop
    p := to_regprocedure(v.s);
    if p is null then ecarts := ecarts || ('absente : ' || v.s);
    elsif not exists (select 1 from pg_proc where oid = p and prosecdef and prokind = 'f' and prorettype <> 'trigger'::regtype) then ecarts := ecarts || ('nature changée : ' || v.s);
    elsif (select coalesce(proacl::text, '(defaut)') from pg_proc where oid = p) <> v.acl then ecarts := ecarts || ('droits changés : ' || v.s);
    end if;
  end loop;
  if cardinality(ecarts) > 0 then raise exception 'Migration arrêtée, relevé à refaire : %', ecarts; end if;
end $$;

-- 1. Accès nommés d'abord, puis retrait à PUBLIC
grant execute on function lab_eval.creer_unites_b(text[]) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.creer_unites_b(text[]) from public;
grant execute on function lab_eval.d0_enregistrer(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.d0_enregistrer(jsonb) from public;
grant execute on function lab_eval.d0_prendre() to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.d0_prendre() from public;
grant execute on function lab_eval.p4_enregistrer(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4_enregistrer(jsonb) from public;
grant execute on function lab_eval.p4_prendre(text) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4_prendre(text) from public;
grant execute on function lab_eval.p4q_ecrire_entree(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4q_ecrire_entree(jsonb) from public;
grant execute on function lab_eval.p4q_enregistrer(jsonb) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4q_enregistrer(jsonb) from public;
grant execute on function lab_eval.p4q_prendre(text) to anon, authenticated, service_role, lab_dev, lab_eval_rw;
revoke execute on function lab_eval.p4q_prendre(text) from public;

-- 2. Contrôle
do $$
declare s text; n int := 0;
begin
  foreach s in array array[
    'lab_eval.creer_unites_b(text[])',
    'lab_eval.d0_enregistrer(jsonb)',
    'lab_eval.d0_prendre()',
    'lab_eval.p4_enregistrer(jsonb)',
    'lab_eval.p4_prendre(text)',
    'lab_eval.p4q_ecrire_entree(jsonb)',
    'lab_eval.p4q_enregistrer(jsonb)',
    'lab_eval.p4q_prendre(text)']
  loop
    if has_function_privilege('public', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('anon', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('authenticated', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('lab_dev', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('lab_eval_rw', to_regprocedure(s), 'EXECUTE') then n := n + 1; end if;
  end loop;
  if n > 0 then raise exception 'Contrôle en échec sur % fonction(s) : annulation', n; end if;
end $$;

commit;
