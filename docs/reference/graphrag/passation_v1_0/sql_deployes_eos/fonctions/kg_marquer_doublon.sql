-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=fc5e7da004ca71b76d83aa2c23440fb3
CREATE OR REPLACE FUNCTION public.kg_marquer_doublon()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare v_id text; v_sim numeric;
begin
 if new.embedding is null or new.statut <> 'propose' then return new; end if;
 select n.id, 1 - (n.embedding <=> new.embedding)
 into v_id, v_sim
 from public.kg_noeud n
 where n.statut = 'valide' and n.type = new.type
 and coalesce(n.secteur,'') = coalesce(new.secteur,'')
 and n.id <> new.id and n.embedding is not null
 order by n.embedding <=> new.embedding
 limit 1;
 if v_sim is not null and v_sim >= 0.88 then
 new.doublon_de := v_id; new.similarite_doublon := round(v_sim, 3);
 end if;
 return new;
end $function$
;
