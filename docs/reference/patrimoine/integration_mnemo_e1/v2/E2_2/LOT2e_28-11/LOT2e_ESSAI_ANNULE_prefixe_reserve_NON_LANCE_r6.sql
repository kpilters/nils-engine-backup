-- LOT 2e r6 (28/11, réconciliation du verdict SECURITY v4) — ESSAI ANNULÉ du prédicat de liste blanche ASCII sur nils_orch_tours.fiche_id (pièce P4 de l'ébauche L6). NON LANCÉ. Non ratifié. Remplace d68c5a29… (v5). Intègre C-2e-1 et C-2e-2. Aucun VALIDATE CONSTRAINT, aucune donnée historique modifiée.
-- Exige : ratification SECURITY de ce fichier + GO distinct de Kris. Environnement : EOS Recette obaggzabonueuzgwxmja uniquement. Session postgres. UNE SEULE soumission.
-- Forme : un seul bloc DO terminé TOUJOURS par une exception (comme l'essai 2a, résultat dans le message) ; n'utilise pas 99_FIN et ne dépend pas d'E0.
-- Interdits : COMMIT ; aucune relance après arrêt sans accord de SECURITY. Fixtures : ids 9200301-9200309 (hors plages 2b/2d/C5-T3), membre SYNTH-E2-E, insérés puis annulés.
-- Contrat vérifié (C-2e-1) : NULL | `_compte` (égalité exacte) | 1 à 100 caractères de la forme ^[A-Za-z0-9][A-Za-z0-9._:-]*$ (intervalles de points de code : aucune classe dépendante de la locale). Refuse blancs, contrôles, invisibles, variantes de soulignement, `|`, `/`, `%`, `\`, tout non-ASCII, tout préfixe `_` hors `_compte`, > 100 caractères. Aucune des 57 lignes modifiée.
-- Retour arrière (hors essai, sous GO distinct, si l'application est un jour jouée) : alter table public.nils_orch_tours drop constraint nils_orch_tours_fiche_reservee_chk;
do $essai$
declare
  r jsonb := '[]'::jsonb;
  ko text[] := '{}';
  c_def constant text := $q$select md5(string_agg(conrelid::regclass::text||':'||conname||':'||pg_get_constraintdef(oid),'|' order by conrelid::regclass::text, conname)) from pg_constraint where connamespace='public'::regnamespace$q$;
  q_rows constant text := $q$select md5(coalesce(string_agg(x::text,'|' order by x.id),'')) from public.nils_orch_tours x where x.id not between 9200301 and 9200399$q$;
  c0 text; c1 text; c2 text; n0 bigint; n1 bigint; rows0 text; rows1 text; rows2 text; seq0 bigint; seq1 bigint; sq0 boolean; sq1 boolean;
  nb_c0 bigint; nb_c1 bigint; nb_u bigint; nb_u1 bigint; df text; cv boolean; st text; mm text;
  ok boolean;
begin
  perform set_config('lock_timeout','3s',true);
  -- ===== AVANT (relevés et préconditions)
  execute c_def into c0; execute q_rows into rows0;
  select count(*) into n0 from public.nils_orch_tours;
  select count(*) into nb_c0 from pg_constraint where connamespace='public'::regnamespace;
  select last_value, is_called into seq0, sq0 from public.nils_orch_tours_id_seq;
  select count(*) into nb_u from public.nils_orch_tours where fiche_id is not null and fiche_id <> '_compte' and not (char_length(fiche_id) between 1 and 100 and fiche_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$');   -- C-2e-4 : valeurs existantes hors prédicat (attendu 0)
  r := r || jsonb_build_object('avant', jsonb_build_object('tours', n0, 'contraintes_n', nb_c0, 'contraintes_md5', c0, 'rows_md5', rows0, 'sequence', seq0, 'sequence_appelee', sq0,
        'valeurs_existantes_hors_predicat', nb_u,
        'tours__compte', (select count(*) from public.nils_orch_tours where fiche_id='_compte'),
        'tours_fiche_null', (select count(*) from public.nils_orch_tours where fiche_id is null),
        'ids_fixtures_deja_presents', (select count(*) from public.nils_orch_tours where id between 9200301 and 9200399),
        'triggers_utilisateur', (select count(*) from pg_trigger where tgrelid='public.nils_orch_tours'::regclass and not tgisinternal),
        'contrainte_reservee_existe', exists(select 1 from pg_constraint where conrelid='public.nils_orch_tours'::regclass and conname='nils_orch_tours_fiche_reservee_chk')));
  if n0 <> 57 then ko := ko || 'E0_57_TOURS_ATTENDUS'; end if;
  if c0 not in ('69dde66cde1cd88c15ed3beb64ae8ff7','379d73d76a4ca7d1352ec21e7eec2b06') or nb_c0 <> 64 then ko := ko || 'ETAT_CONTRAINTES_NON_CONFORME(69dde66c ou 379d73d7 apres 2d)'; end if;
  if seq0 <> 88 or not sq0 then ko := ko || 'SEQUENCE_88_ATTENDUE'; end if;
  if nb_u <> 0 then ko := ko || 'VALEURS_EXISTANTES_EN_CONFLIT_AVEC_LA_CONTRAINTE'; end if;
  if (select count(*) from public.nils_orch_tours where fiche_id='_compte') <> 3 or (select count(*) from public.nils_orch_tours where fiche_id is null) <> 3 then ko := ko || 'REPARTITION_COMPTE_NULL_NON_3_3'; end if;
  if exists(select 1 from public.nils_orch_tours where id between 9200301 and 9200399) then ko := ko || 'IDS_FIXTURES_DEJA_PRESENTS'; end if;
  if exists(select 1 from pg_constraint where conrelid='public.nils_orch_tours'::regclass and conname='nils_orch_tours_fiche_reservee_chk') then ko := ko || 'CONTRAINTE_DEJA_PRESENTE'; end if;

  if cardinality(ko)=0 then
  begin
    -- ===== PHASE AVANT : démonstration de l'absence de réservation (attendu : l'insertion de « _x » est acceptée)
    begin
      insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200301,'s-e2-e-av','SYNTH-E2-E','_x','termine');
      r := r || jsonb_build_object('AVANT_E1_insert__x_accepte', true);
    exception when others then
      r := r || jsonb_build_object('AVANT_E1_insert__x_accepte', false, 'detail', sqlerrm); ko := ko || 'AVANT_E1_DEFAUT_ABSENT_A_EXPLIQUER';
    end;
    delete from public.nils_orch_tours where id = 9200301;   -- les fixtures de la phase AVANT sont retirées avant l'ajout de la contrainte
    -- ===== APPLICATION de la pièce P4 (dans la transaction)
    alter table public.nils_orch_tours add constraint nils_orch_tours_fiche_reservee_chk
      check (fiche_id is null or fiche_id = '_compte' or (char_length(fiche_id) between 1 and 100 and fiche_id ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$')) not valid;   -- C-2e-1 : liste blanche ASCII ; NOT VALID : aucun contrôle des lignes existantes à l'ajout ; aucun VALIDATE n'est joué (décision distincte)
    execute c_def into c1; select count(*) into nb_c1 from pg_constraint where connamespace='public'::regnamespace;
    select pg_get_constraintdef(oid), convalidated into df, cv from pg_constraint where conrelid='public.nils_orch_tours'::regclass and conname='nils_orch_tours_fiche_reservee_chk';
    execute q_rows into rows1; select count(*) into n1 from public.nils_orch_tours where id not between 9200301 and 9200399;
    r := r || jsonb_build_object('apres_ajout', jsonb_build_object('contraintes_n', nb_c1, 'contraintes_md5_a_constater', c1, 'definition', df, 'validee', cv, 'rows_md5', rows1, 'tours', n1));
    if nb_c1 <> nb_c0 + 1 then ko := ko || 'E2_65_CONTRAINTES_ATTENDUES'; end if;
    if cv is not false then ko := ko || 'E2_CONTRAINTE_DEVRAIT_ETRE_NOT_VALID'; end if;   -- NOT VALID : les lignes existantes ne sont pas contrôlées à l'ajout
    if rows1 <> rows0 or n1 <> 57 then ko := ko || 'E2_LIGNES_EXISTANTES_MODIFIEES'; end if;
    if df is null or df not like '%_compte%' then ko := ko || 'E2_DEFINITION_SANS__compte'; end if;
    -- ===== PHASE APRES : tests directs (chacun dans un sous-bloc)
    -- T1 _compte accepté
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200302,'s-e2-e-1','SYNTH-E2-E','_compte','termine');
      r := r || jsonb_build_object('T1__compte_accepte', true);
    exception when others then r := r || jsonb_build_object('T1__compte_accepte', false, 'detail', sqlerrm); ko := ko || 'T1__compte_refuse'; end;
    -- T2 « _x » refusé (23514, bonne contrainte)
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200303,'s-e2-e-2','SYNTH-E2-E','_x','termine');
      r := r || jsonb_build_object('T2__x_refuse', false); ko := ko || 'T2__x_accepte';
    exception when check_violation then ok := (sqlerrm like '%nils_orch_tours_fiche_reservee_chk%'); r := r || jsonb_build_object('T2__x_refuse', ok); if not ok then ko := ko || 'T2_mauvaise_contrainte'; end if;
      when others then r := r || jsonb_build_object('T2__x_refuse', false, 'detail', sqlstate||sqlerrm); ko := ko || 'T2_autre_erreur'; end;
    -- T3 « _ » seul, « _COMPTE », « _compte2 » refusés (égalité exacte uniquement)
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200304,'s-e2-e-3','SYNTH-E2-E','_','termine');
      r := r || jsonb_build_object('T3a__seul_refuse', false); ko := ko || 'T3a_accepte';
    exception when check_violation then r := r || jsonb_build_object('T3a__seul_refuse', true); when others then ko := ko || 'T3a_autre_erreur'; end;
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200304,'s-e2-e-3','SYNTH-E2-E','_COMPTE','termine');
      r := r || jsonb_build_object('T3b__COMPTE_refuse', false); ko := ko || 'T3b_accepte';
    exception when check_violation then r := r || jsonb_build_object('T3b__COMPTE_refuse', true); when others then ko := ko || 'T3b_autre_erreur'; end;
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200304,'s-e2-e-3','SYNTH-E2-E','_compte2','termine');
      r := r || jsonb_build_object('T3c__compte2_refuse', false); ko := ko || 'T3c_accepte';
    exception when check_violation then r := r || jsonb_build_object('T3c__compte2_refuse', true); when others then ko := ko || 'T3c_autre_erreur'; end;
    -- T3d (arbitrages CORE 28/11 03:37 puis 03:46) : validation POSITIVE ; vide, blancs, espaces parasites, caractères invisibles ou de contrôle, variantes Unicode, majuscules : tous refusés, sans normalisation
    declare v text; nref int := 0; nacc text := ''; nok int := 0; nrej text := ''; liste text[] := array[
        '', ' ', '  ', ' _compte', '_compte ', 'FICHE A', 'FICHE-A ', ' FICHE-A', E'\tFICHE-A', E'FICHE-A\n', E'FICHE-A\r', '_COMPTE', '_compte2', '_x', '_',
        chr(160)||'FICHE-CORE-A1', 'FICHE-CORE'||chr(160)||'A1', '_compte'||chr(160), 'FICHE'||chr(8203)||'-CORE-A1', chr(8203)||'_compte', chr(65279)||'FICHE-CORE-A1', 'FICHE'||chr(173)||'-CORE-A1',
        'FICHE-CORE-A1'||chr(7), 'FICHE-CORE'||chr(1)||'A1', 'FICHE-CORE'||chr(27)||'A1', 'FICHE-CORE'||chr(127)||'A1', 'FICHE-CORE'||chr(133)||'A1', 'FICHE-CORE-A1'||chr(8232),
        chr(65343)||'compte', 'FICHE'||chr(8209)||'CORE-A1', 'FICHE-CORE-'||chr(1040)||'1', 'F'||chr(201)||'ICHE-CORE-A1', 'FICHE-CORE-A'||chr(65297),
        'e1a10000-0000-4000-8000-00000000000'||chr(1633), 'e1a10000-0000-4000-8000-000000000001'||chr(769), 'FICHE-CORE-Ae'||chr(769), 'FICHE-CORE-A1'||chr(128512),
        'FICHE|A', 'FICHE/A', 'FICHE%A', 'FICHE\A', repeat('a',101), repeat('A',200)];
        ok_liste text[] := array[
        'a5a5a5a5-0000-4000-9000-00000000000a', 'E1A10000-0000-4000-8000-000000000001', 'e1a10000-0000-4000-8000-00000000000g', repeat('a',100), 'FICHE-'||repeat('A',60),
        'a_b', '9abc', 'A.b:c-d', 'FICHE-CORE-A1', 'SYNTH-FICHE-F1', 'FICHE-MEM-X', '_compte']; begin
      foreach v in array liste loop
        begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200309,'s-e2-e-9','SYNTH-E2-E',v,'termine'); nacc := nacc || '[' || encode(convert_to(v,'UTF8'),'hex') || ']';
        exception when check_violation then nref := nref + 1; when others then nacc := nacc || '{autre:' || sqlstate || '}'; end;
        delete from public.nils_orch_tours where id = 9200309;
      end loop;
      r := r || jsonb_build_object('T3d_refuses', nref, 'T3d_attendus', array_length(liste,1), 'T3d_acceptes_a_tort_hex', nacc);
      if nref <> array_length(liste,1) or nacc <> '' then ko := ko || 'T3d_identifiants_mal_filtres'; end if;
      -- T3f (C-2e-2) : identifiants légitimes ou conformes à la liste blanche : tous ACCEPTÉS (dont l'UUID en majuscules de la ligne historique)
      foreach v in array ok_liste loop
        begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200309,'s-e2-e-9','SYNTH-E2-E',v,'termine'); nok := nok + 1;
        exception when others then nrej := nrej || '[' || encode(convert_to(v,'UTF8'),'hex') || ':' || sqlstate || ']'; end;
        delete from public.nils_orch_tours where id = 9200309;
      end loop;
      r := r || jsonb_build_object('T3f_acceptes', nok, 'T3f_attendus', array_length(ok_liste,1), 'T3f_refuses_a_tort_hex', nrej);
      if nok <> array_length(ok_liste,1) or nrej <> '' then ko := ko || 'T3f_identifiants_legitimes_refuses'; end if;
    end;
    -- T3e supprimé (r6) : aucun VALIDATE CONSTRAINT, même dans l'essai annulé.
    -- T4 NULL accepté ; T5 identifiants ordinaires acceptés
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200305,'s-e2-e-4','SYNTH-E2-E',null,'termine');
      r := r || jsonb_build_object('T4_NULL_accepte', true);
    exception when others then r := r || jsonb_build_object('T4_NULL_accepte', false, 'detail', sqlerrm); ko := ko || 'T4_NULL_refuse'; end;
    begin insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut) overriding system value values (9200306,'s-e2-e-5','SYNTH-E2-E','FICHE-CORE-A1','termine'),
        (9200307,'s-e2-e-6','SYNTH-E2-E','SYNTH-FICHE-F1','termine'), (9200308,'s-e2-e-7','SYNTH-E2-E','e1a10000-0000-4000-8000-000000000001','termine');
      r := r || jsonb_build_object('T5_identifiants_ordinaires_acceptes', true);
    exception when others then r := r || jsonb_build_object('T5_identifiants_ordinaires_acceptes', false, 'detail', sqlerrm); ko := ko || 'T5_ordinaire_refuse'; end;
    -- T6 UPDATE : vers « _x » refusé, vers « _compte » accepté
    begin update public.nils_orch_tours set fiche_id='_x' where id=9200306;
      r := r || jsonb_build_object('T6a_update__x_refuse', false); ko := ko || 'T6a_accepte';
    exception when check_violation then r := r || jsonb_build_object('T6a_update__x_refuse', true); when others then ko := ko || 'T6a_autre_erreur'; end;
    begin update public.nils_orch_tours set fiche_id='_compte' where id=9200306;
      r := r || jsonb_build_object('T6b_update__compte_accepte', true);
    exception when others then r := r || jsonb_build_object('T6b_update__compte_accepte', false, 'detail', sqlerrm); ko := ko || 'T6b_refuse'; end;
    -- T7 les 57 lignes d'origine et la séquence sont intactes malgré les fixtures
    execute q_rows into rows2; select last_value, is_called into seq1, sq1 from public.nils_orch_tours_id_seq;
    r := r || jsonb_build_object('T7', jsonb_build_object('rows_md5', rows2, 'identique_a_avant', rows2 = rows0, 'sequence', seq1, 'sequence_appelee', sq1,
          'fixtures_presentes', (select count(*) from public.nils_orch_tours where id between 9200301 and 9200399)));
    if rows2 <> rows0 then ko := ko || 'T7_LIGNES_ORIGINE_MODIFIEES'; end if;
    if seq1 <> 88 or not sq1 then ko := ko || 'T7_SEQUENCE_MODIFIEE'; end if;
    -- ===== RETRAIT de la contrainte (retour arrière) : sans effet sur les lignes
    delete from public.nils_orch_tours where id between 9200301 and 9200399;
    alter table public.nils_orch_tours drop constraint nils_orch_tours_fiche_reservee_chk;
    execute c_def into c2; execute q_rows into rows2;
    r := r || jsonb_build_object('apres_retrait', jsonb_build_object('contraintes_md5', c2, 'identique_a_avant', c2 = c0, 'rows_md5_identique', rows2 = rows0));
    if c2 <> c0 then ko := ko || 'RETRAIT_EMPREINTE_CONTRAINTES_DIFFERENTE'; end if;
    if rows2 <> rows0 then ko := ko || 'RETRAIT_LIGNES_MODIFIEES'; end if;
  exception when others then
    ko := ko || ('EXCEPTION_'||sqlstate||'_'||sqlerrm);
  end;
  end if;
  r := jsonb_build_object('conditions_d_arret_declenchees', to_jsonb(ko), 'verdict_essai', case when cardinality(ko)=0 then 'CONFORME' else 'ARRET_ET_RESTITUTION' end, 'releves', r);
  raise exception 'RESULTAT_ESSAI_2E_PREFIXE_RESERVE %', r::text;   -- rollback forcé : aucune écriture persistante
end $essai$;
-- ===== APRÈS LE ROLLBACK (autre requête) : rejouer 00_RELEVE_COMMUN et E1-13 v2 ; en plus : select to_regclass('public.nils_orch_tours'), count(*) des constraints = 64 et md5 = valeur « avant » du message, aucune ligne 9200301-9200399, séquence 88.
-- Attendu : acl, corps, contraintes (64, valeur initiale), memberships 45, 57 tours, 3 qualifications, séquence 88, registre 18, évènements 40, pg_stat_statements : seules les entrées en plus.
