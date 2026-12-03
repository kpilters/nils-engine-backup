-- EXPORT LECTURE SEULE depuis EOS production (schema_migrations), 03/12/2026
-- version 20261119113005 · nom kg_apparier_v1_2_negation_contraste
-- Statut : DÉPLOYÉ (ne pas rejouer sur EOS prod). Source reconstituée depuis les statements appliqués.

create or replace function public.kg_cles_texte(p text) returns text[] language sql immutable as $$
  select public.kg_cles(regexp_replace(public.kg_norm(p), '(^|[,;.] ?|\m(?:et|mais|ou) )(pas|non|jamais)\M((?: (?:sur|de|du|des|la|le|les|a|en|au|aux|vraiment|trop))*)( [a-z]+)', '\1 ', 'g'))
$$;
