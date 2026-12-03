-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=eb242d7fc0df25d8eef317f75083f897
CREATE OR REPLACE FUNCTION public.kg_calculer_poids()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_reg jsonb; v_version int;
begin
 select valeur into v_reg from public.nils_reglages where cle = 'graphe_apprentissage';
 select coalesce(max(version),0) + 1 into v_version from public.kg_poids_version;
 insert into public.kg_poids_version(version) values (v_version);
 insert into public.kg_poids(version, lien_id, poids, n_joueurs, gain_moyen)
 select v_version, l.id,
 least((v_reg->>'borne_max')::numeric, greatest((v_reg->>'borne_min')::numeric,
 round(l.poids * (1 + g.gain_moyen), 3))),
 g.n_joueurs, g.gain_moyen
 from public.kg_lien l join public.kg_v_gain g on g.exercice_id = l.cible
 where l.type = 's_entraine_par' and l.statut = 'valide'
 and g.n_joueurs >= (v_reg->>'seuil_joueurs')::int;
 return v_version;
end $function$
;
