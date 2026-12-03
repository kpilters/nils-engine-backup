-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=091be35bfbb18feadf0d9af24ad6bd9f
CREATE OR REPLACE FUNCTION public.kg_desactiver_poids(p_par text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
 if coalesce(trim(p_par),'') = '' then raise exception 'Désactivation refusée : nom obligatoire'; end if;
 insert into public.kg_historique(table_nom, cle, operation, avant, par)
 select 'kg_poids_version', version::text, 'DESACTIVATION', jsonb_build_object('version', version), p_par
 from public.kg_poids_version where active;
 update public.kg_poids_version set active = false, desactive_le = now() where active;
end $function$
;
