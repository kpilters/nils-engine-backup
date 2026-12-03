-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=f17e789839437ca4d8d9d98b560ac1fa
CREATE OR REPLACE FUNCTION public.kg_intention_trg()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  begin
    perform public.kg_intention_journaliser(new.id, false);
  exception when others then
    null;
  end;
  return null;
end $function$
;
