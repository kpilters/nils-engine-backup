-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=1443be0cbbd38cb6e7921d66df226097
CREATE OR REPLACE FUNCTION public.kg_controle_plafond()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare v_max int; v_nb int; v_cle text;
begin
 if new.statut <> 'valide' then return new; end if;
 v_cle := case when new.type = 'departage' then 'departage_reponses' else new.type end;
 select (plafonds->>v_cle)::int into v_max
 from public.kg_ontologie order by version desc limit 1;
 if v_max is null then return new; end if;
 if new.type = 'departage' then
 select count(distinct condition->>'reponse') into v_nb from public.kg_lien
 where source = new.source and type = 'departage' and statut = 'valide' and id <> coalesce(new.id,-1);
 if (new.condition->>'reponse') not in (select condition->>'reponse' from public.kg_lien
 where source = new.source and type='departage' and statut='valide') then v_nb := v_nb + 1; end if;
 else
 select count(*) + 1 into v_nb from public.kg_lien
 where source = new.source and type = new.type and statut = 'valide' and id <> coalesce(new.id,-1);
 end if;
 if v_nb > v_max then
 raise exception 'Plafond % atteint pour % (% > %) : découpage à revoir par Kris', v_cle, new.source, v_nb, v_max;
 end if;
 return new;
end $function$
;
