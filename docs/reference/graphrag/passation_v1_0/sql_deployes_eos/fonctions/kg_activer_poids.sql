-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=9c237550f71711a97fbec592960fbb8d
CREATE OR REPLACE FUNCTION public.kg_activer_poids(p_version integer, p_par text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
 if coalesce(trim(p_par),'') = '' then raise exception 'Activation refusée : nom du valideur obligatoire'; end if;
 if not exists (select 1 from public.kg_poids_version where version = p_version) then
 raise exception 'Version % inconnue', p_version; end if;
 update public.kg_poids_version set active = false, desactive_le = now() where active;
 update public.kg_poids_version set active = true, active_par = p_par, active_le = now(), desactive_le = null
 where version = p_version;
 insert into public.kg_historique(table_nom, cle, operation, apres, par)
 values ('kg_poids_version', p_version::text, 'ACTIVATION', jsonb_build_object('version', p_version), p_par);
end $function$
;
