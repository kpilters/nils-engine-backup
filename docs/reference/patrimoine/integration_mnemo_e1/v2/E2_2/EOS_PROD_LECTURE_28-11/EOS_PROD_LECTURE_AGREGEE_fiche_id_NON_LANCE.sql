-- NILS — Lecture AGRÉGÉE EOS PROD (fidzgixyhabykqrpqjvs) pour le lot 2e. NON LANCÉ. Soumis à SECURITY le 28/11.
-- Accès EOS PROD refusé par le garde-fou de session : ce fichier ne sera joué qu'avec une autorisation distincte de Kris, après avis SECURITY, sans contournement.
-- Propriétés : transaction READ ONLY ; aucune ligne de données rendue ; aucune valeur rendue ; résultat = agrégats + formes masquées (chiffres -> N, lettres -> A),
-- 3 formes distinctes au plus par table ; le résultat sort par une exception (P0001), donc aucune trace persistante, même si une écriture était tentée (impossible en READ ONLY).
-- Prédicat évalué : celui du lot 2e r6 (C-2e-1), à l'identique.
begin read only;
do $$
declare r record; v_n bigint; v_hors bigint; v_pipe bigint; v_maj bigint; v_lmax int; v_cpt bigint; v_formes jsonb; v_res jsonb := '[]'::jsonb; v_nb_tables int := 0;
begin
  for r in select c.table_schema s, c.table_name t, c.data_type d
           from information_schema.columns c
           join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
           where c.column_name = 'fiche_id' and c.table_schema not in ('pg_catalog','information_schema')
           order by 1, 2 loop
    v_nb_tables := v_nb_tables + 1;
    if r.d not in ('text','character varying','character') then
      v_res := v_res || jsonb_build_object('schema', r.s, 'table', r.t, 'type', r.d, 'analyse', 'type_non_texte'); continue; end if;
    execute format($q$select count(*) filter (where fiche_id is not null),
        count(*) filter (where fiche_id is not null and fiche_id <> '_compte' and not (char_length(fiche_id) between 1 and 100 and fiche_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$')),
        count(*) filter (where position('|' in fiche_id) > 0),
        count(*) filter (where fiche_id ~ '[A-Z]'),
        coalesce(max(char_length(fiche_id)), 0),
        count(*) filter (where fiche_id = '_compte')
      from %I.%I$q$, r.s, r.t) into v_n, v_hors, v_pipe, v_maj, v_lmax, v_cpt;
    execute format($q$select coalesce(jsonb_agg(f), '[]'::jsonb) from (
        select distinct left(regexp_replace(regexp_replace(fiche_id, '[0-9]', 'N', 'g'), '[^N._:|-]', 'A', 'g'), 40) f
        from %I.%I where fiche_id is not null and fiche_id <> '_compte'
          and not (char_length(fiche_id) between 1 and 100 and fiche_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$')
        order by 1 limit 3) x$q$, r.s, r.t) into v_formes;
    v_res := v_res || jsonb_build_object('schema', r.s, 'table', r.t, 'type', r.d, 'non_nuls', v_n, 'hors_predicat', v_hors, 'avec_barre', v_pipe,
                                         'avec_majuscule', v_maj, 'longueur_max', v_lmax, 'egal_compte', v_cpt, 'formes_masquees_hors_predicat', v_formes);
  end loop;
  raise exception 'EOSPROD_LECTURE %', jsonb_build_object('tables', v_nb_tables, 'resultats', v_res)::text using errcode = 'P0001';
end $$;
rollback;
