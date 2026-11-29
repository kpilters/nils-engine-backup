-- SONDE DU GENERATEUR DE JETONS v3 (correctif OVERRIDING SYSTEM VALUE : nils_orch_tours.id est GENERATED ALWAYS) — NON EXECUTEE. A lire par SECURITY avant execution ; execution par Kris ou CORE (fonction reservee a postgres/service_role).
-- Ce que cette sonde qualifie : le VRAI generateur (public._nils_tour_attribuer -> gen_random_uuid()), appele deux fois.
-- Ce qu'elle ne qualifie pas et ne remplace pas : le controle des constantes du banc (e1e10000-...), fait par le SQL E1-13 v2 ; le banc n'utilise jamais le generateur.
-- Tout est cree puis annule : le bloc se termine TOUJOURS par une exception (rollback integral). Aucun avancement persistant de sequence : les ids sont fournis explicitement et le bloc compare la sequence avant/apres.
-- Sortie : uniquement des booleens dans le message d'exception. Aucune valeur de jeton n'est affichee ni retournee.
begin;
do $sonde$
declare
  r1 jsonb; r2 jsonb; j1 text; j2 text;
  s0 bigint; c0 boolean; s1 bigint; c1 boolean;
  b_reserve1 boolean; b_reserve2 boolean; b_v4_1 boolean; b_v4_2 boolean;
  b_variante_1 boolean; b_variante_2 boolean; b_hors_constantes boolean; b_hors_existants boolean;
  b_distincts boolean; b_coherent_etat boolean; b_tours_en_cours boolean; b_sequence boolean; b_ok boolean;
  re_v4 constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$';
begin
  if exists (select 1 from public.nils_orch_etat where session_id in ('s-e1-sonde-gen-1','s-e1-sonde-gen-2'))
     or exists (select 1 from public.nils_orch_tours where id in (9199001,9199002) or session_id in ('s-e1-sonde-gen-1','s-e1-sonde-gen-2')) then
    raise exception 'SONDE_PRECONDITION_NON_REMPLIE : session ou tour de sonde deja present (aucune ecriture faite)';
  end if;
  select last_value, is_called into s0, c0 from public.nils_orch_tours_id_seq;
  -- deux sessions synthetiques et deux tours au statut recu (ids explicites avec OVERRIDING SYSTEM VALUE : la sequence d'identite n'est pas consommee)
  insert into public.nils_orch_etat(session_id, membre_id) values ('s-e1-sonde-gen-1','SYNTH-E1-SONDE'), ('s-e1-sonde-gen-2','SYNTH-E1-SONDE');
  insert into public.nils_orch_tours(id, session_id, membre_id, statut) overriding system value values (9199001,'s-e1-sonde-gen-1','SYNTH-E1-SONDE','recu'), (9199002,'s-e1-sonde-gen-2','SYNTH-E1-SONDE','recu');
  -- deux appels au vrai generateur
  r1 := public._nils_tour_attribuer('s-e1-sonde-gen-1', 9199001, 60);
  r2 := public._nils_tour_attribuer('s-e1-sonde-gen-2', 9199002, 60);
  j1 := r1->>'jeton'; j2 := r2->>'jeton';
  select last_value, is_called into s1, c1 from public.nils_orch_tours_id_seq;
  b_reserve1 := coalesce(r1->>'resultat' = 'reserve', false);
  b_reserve2 := coalesce(r2->>'resultat' = 'reserve', false);
  b_v4_1 := coalesce(j1 ~ re_v4, false);
  b_v4_2 := coalesce(j2 ~ re_v4, false);
  b_variante_1 := coalesce(substr(j1,20,1) in ('8','9','a','b') and substr(j1,15,1) = '4', false);
  b_variante_2 := coalesce(substr(j2,20,1) in ('8','9','a','b') and substr(j2,15,1) = '4', false);
  b_hors_constantes := coalesce(j1 not like 'e1e10000-0000-4000-8000-0000000000%' and j2 not like 'e1e10000-0000-4000-8000-0000000000%', false);
  b_hors_existants := coalesce(not exists (select 1 from public.nils_orch_etat where jeton_tour::text in (j1,j2) and session_id not in ('s-e1-sonde-gen-1','s-e1-sonde-gen-2'))
                      and not exists (select 1 from public.nils_orch_tours where jeton::text in (j1,j2) and id not in (9199001,9199002)), false);
  b_distincts := coalesce(j1 <> j2, false);
  b_coherent_etat := coalesce((select count(*) = 2 from public.nils_orch_etat where (session_id = 's-e1-sonde-gen-1' and jeton_tour::text = j1 and tour_en_cours = 9199001) or (session_id = 's-e1-sonde-gen-2' and jeton_tour::text = j2 and tour_en_cours = 9199002)), false);
  b_tours_en_cours := coalesce((select count(*) = 2 from public.nils_orch_tours where id in (9199001,9199002) and statut = 'en_cours' and jeton::text in (j1,j2)), false);
  b_sequence := coalesce(s0 = s1 and c0 = c1, false);
  b_ok := b_reserve1 and b_reserve2 and b_v4_1 and b_v4_2 and b_variante_1 and b_variante_2 and b_hors_constantes and b_hors_existants and b_distincts and b_coherent_etat and b_tours_en_cours and b_sequence;
  raise exception 'SONDE_GENERATEUR (annulee) : reserve_1=% reserve_2=% uuid_v4_1=% uuid_v4_2=% variante_8_b_1=% variante_8_b_2=% hors_constantes_banc=% hors_jetons_existants=% deux_jetons_distincts=% etat_coherent=% tours_en_cours=% sequence_inchangee=% => OK_GLOBAL=%',
    b_reserve1, b_reserve2, b_v4_1, b_v4_2, b_variante_1, b_variante_2, b_hors_constantes, b_hors_existants, b_distincts, b_coherent_etat, b_tours_en_cours, b_sequence, b_ok;
end
$sonde$;
rollback;
-- Apres execution : relancer SQL_E1-13 v2 (lecture seule) ; toutes les colonnes egal_* doivent etre true (preuve que le rollback est integral, sequence 88 comprise).
