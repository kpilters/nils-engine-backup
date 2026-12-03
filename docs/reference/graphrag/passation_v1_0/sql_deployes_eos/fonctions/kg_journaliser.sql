-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=00baef48fcace5ba1d4289ee3627f316
CREATE OR REPLACE FUNCTION public.kg_journaliser()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
declare v_cle text; v_par text;
begin
 v_cle := coalesce(to_jsonb(new)->>'id', to_jsonb(new)->>'noeud_id', to_jsonb(old)->>'id', to_jsonb(old)->>'noeud_id');
 v_par := coalesce(to_jsonb(new)->>'valide_par', to_jsonb(new)->>'propose_par', current_user);
 insert into public.kg_historique(table_nom, cle, operation, avant, apres, par)
 values (tg_table_name, v_cle, tg_op,
 case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
 case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end,
 v_par);
 return coalesce(new, old);
end $function$
;
