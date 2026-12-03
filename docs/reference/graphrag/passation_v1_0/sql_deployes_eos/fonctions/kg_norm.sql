-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=970b54622b97ced8be0f620b1ebfb939
CREATE OR REPLACE FUNCTION public.kg_norm(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select btrim(regexp_replace(translate(lower(coalesce(p, '')), 'àâäáãéèêëíìîïóòôöõúùûüçñœ’''', 'aaaaaeeeeiiiiooooouuuucno  '), '\s+', ' ', 'g'))
$function$
;
