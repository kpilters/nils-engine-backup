-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=188870cd87ce7a0e06da1a50510eac2c
CREATE OR REPLACE FUNCTION public.kg_graphe_actif(p_membre_id text, p_secteur text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select exists (
    select 1 from public.kg_reglage r
    where p_secteur = any(r.graphe_secteurs_actifs)
      and (p_membre_id = any(r.comptes_test) or p_secteur = any(r.graphe_secteurs_ouverts))
  );
$function$
;
