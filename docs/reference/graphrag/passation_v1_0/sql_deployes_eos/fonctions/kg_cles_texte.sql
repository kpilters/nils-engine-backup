-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=f0104f816e0bcf52a918b47deda944ab
CREATE OR REPLACE FUNCTION public.kg_cles_texte(p text)
 RETURNS text[]
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select public.kg_cles(regexp_replace(public.kg_norm(p), '(^|[,;.] ?|\m(?:et|mais|ou) )(pas|non|jamais)\M((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)', '\1 ', 'g'))
$function$
;
