-- L6 r8.1 (28/11 ~10:00 : r8 86c5d4a1… + deux défauts trouvés en préparant les tests T-P3-CONC et T-P6-IDEM) ; r8 (28/11, corrections A, B, D issues de l'inspection du code) — NON APPLIQUÉ, NON ESSAYÉ, NON RATIFIÉ. L6 SUSPENDU.
-- Remplace, pour les fonctions citées, L6 r6 (74054184…) et r7 (P6/P8). P1, P2 inchangées. P9 : BLOQUÉE (voir L6_P9_BLOCAGE_DE_CONCEPTION_r8.md), aucun SQL livré.
-- Communs r8 :
--  * Identité (A) : clé d'engagement = UUID v4 minuscule généré par le SERVEUR (gen_random_uuid) à la première déclaration ; stable aux révisions ; non signifiante ;
--    idempotente au rejeu : si un évènement 'fait' existe déjà pour (membre, fiche, engagements, tour, rang), sa clé est réutilisée.
--  * Ordre (B) : sentinelle de registre 'engagement:*' par (membre, fiche) portant la frontière d'oubli TOTAL (tour, rang). Verrou consultatif transactionnel par (membre, fiche) :
--    exclusif dans P6, partagé dans P3/P5/P8 -> un oubli total et une écriture concurrente de la même fiche sont sérialisés. Aucune heure n'ordonne quoi que ce soit.
--  * Qualification (D) : empreinte liée à l'opération exacte : sha256('q1|membre|fiche|objet|operation|statut_cible|tour|rang'). Une qualification ne vaut que pour CETTE opération.
-- Fonction utilitaire (nouvelle, propriétaire nils_engagement_proprietaire, EXECUTE : aucun rôle applicatif) :
create or replace function public.nils_qualif_empreinte(p_membre text, p_fiche text, p_objet text, p_operation text, p_statut text, p_tour bigint, p_rang integer)
 returns text language sql immutable set search_path to '' as $f$
  select encode(sha256(convert_to(concat_ws('|','q1',p_membre,p_fiche,p_objet,p_operation,coalesce(p_statut,'-'),p_tour::text,p_rang::text),'UTF8')),'hex') $f$;

-- ===== P3 r8 — objectif_declarer (8e argument : la clé devient FACULTATIVE ; NULL = nouvelle déclaration, identité générée par le serveur)
create or replace function public.objectif_declarer(p_membre text, p_fiche text, p_cle text, p_engagement jsonb, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_r record; v_s record; v_cle text; v_obj text; v_emp text; v_hash text; v_res jsonb; v_n integer := 0; v_rev integer := 0; v_existe boolean;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'))
     or (p_cle is not null and p_cle !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')    -- (A) seule une identité serveur est acceptée en révision
     or p_engagement is null or jsonb_typeof(p_engagement)<>'object' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if length(p_engagement::text) > 4000 or (select count(*) from jsonb_object_keys(p_engagement)) > 32
     or p_engagement ?| array['cle','le','revise_le','revision','statut','statut_le','statut_tour'] then
    return jsonb_build_object('resultat','refuse','motif','contenu_invalide','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  perform pg_advisory_xact_lock_shared(hashtextextended('engagements|'||p_membre||'|'||p_fiche, 0));                -- (B) sérialisation avec P6
  select * into v_s from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle='engagement:*';
  if found and v_s.oubli_tour_id is not null and (p_tour_id, p_op_idx) <= (v_s.oubli_tour_id, coalesce(v_s.oubli_op,0)) then
    return jsonb_build_object('resultat','obsolete','motif','anterieur_a_un_oubli_total','ecrit',false); end if;          -- (B) une écriture couverte par l'oubli total ne passe jamais
  -- (A) identité
  if p_cle is null then
    -- r8.1 (T-P3-CONC) : deux créations concurrentes au même (membre, fiche, tour, rang) sans clé : sans ce verrou EXCLUSIF, chacune ne voit pas l'évènement de l'autre
    -- et tire son propre UUID (deux identités). Avec lui, la seconde attend, retrouve l'évènement de la première et réutilise SA clé (puis doublon ou conflit au registre).
    perform pg_advisory_xact_lock(hashtextextended('creation|'||p_membre||'|'||p_fiche||'|'||p_tour_id||'|'||p_op_idx, 0));
    select substring(e.objet_cle from 12) into v_cle from public.nils_ordre_evenements e
     where e.membre_id=p_membre and e.fiche_id=p_fiche and e.composant='engagements' and e.tour_id=p_tour_id and e.op_idx=p_op_idx and e.nature='fait' limit 1;   -- rejeu : même identité
    if v_cle is null then v_cle := gen_random_uuid()::text; end if;
  else
    v_cle := p_cle;
    if not exists (select 1 from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle=v_cle)
       and not exists (select 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle='engagement:'||v_cle) then
      return jsonb_build_object('resultat','refuse','motif','engagement_inconnu','ecrit',false); end if;
  end if;
  v_obj := 'engagement:'||v_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  v_hash := encode(sha256(convert_to(p_engagement::text,'UTF8')),'hex');
  select * into v_r from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj for update;
  if found and v_r.oubli_tour_id is not null then
    if p_tour_id <= v_r.oubli_tour_id then return jsonb_build_object('resultat','obsolete','motif','tour_non_posterieur_a_la_frontiere_d_oubli','ecrit',false); end if;
    if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.membre_id=p_membre and q.source='core' and q.qualification in ('declaration','correction')
                    and q.empreinte = public.nils_qualif_empreinte(p_membre, p_fiche, v_obj, 'reprise_apres_oubli', null, p_tour_id, p_op_idx)) then   -- (D)
      return jsonb_build_object('resultat','refuse','motif','reprise_non_qualifiee','ecrit',false); end if;
  elsif found and v_r.dernier_hash is not distinct from v_hash then
    return jsonb_build_object('resultat','doublon','motif','contenu_identique','ecrit',false,'cle',v_cle); end if;
  v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', v_obj, p_session, p_tour_id, p_op_idx, 'fait', v_hash);
  if v_res->>'resultat' <> 'applique' then return v_res || jsonb_build_object('ecrit', false, 'cle', v_cle); end if;
  insert into public.carnet_engagement_cles(membre_id, fiche_id, cle) values (p_membre, p_fiche, v_cle) on conflict do nothing;
  get diagnostics v_n = row_count;
  insert into public.carnet_joueur(membre_id, fiche_id, maj_par) values (p_membre, p_fiche, session_user) on conflict (membre_id, fiche_id) do nothing;
  select exists (select 1 from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e->>'cle' = v_cle) into v_existe;
  if v_n = 1 then
    if v_existe then raise exception 'incoherence_carnet : element deja present pour une cle nouvelle (%)', v_emp; end if;
    update public.carnet_joueur set engagements = engagements || jsonb_build_array(p_engagement || jsonb_build_object('cle',v_cle,'le',now(),'revision',0)),
           version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
  else
    if not v_existe then raise exception 'incoherence_carnet : cle sans element (%)', v_emp; end if;
    update public.carnet_joueur set engagements = (
             select coalesce(jsonb_agg(case when e->>'cle' = v_cle
                      then p_engagement || jsonb_build_object('cle',v_cle,'le',e->'le','revise_le',now(),'revision',coalesce((e->>'revision')::int,0)+1)
                           || case when e ? 'statut' then jsonb_build_object('statut',e->'statut','statut_le',e->'statut_le','statut_tour',e->'statut_tour') else '{}'::jsonb end   -- V-1 : jamais de réactivation implicite
                      else e end order by ord), '[]'::jsonb)
               from jsonb_array_elements(engagements) with ordinality t(e,ord)),
           version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche
    returning (select (e->>'revision')::int from jsonb_array_elements(engagements) e where e->>'cle' = v_cle limit 1) into v_rev;
  end if;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
    values (p_membre, p_fiche, 'engagement', jsonb_build_object('operation', case when v_n = 1 then 'declare' else 'revise' end, 'empreinte_cle', v_emp, 'tour_id', p_tour_id, 'op_idx', p_op_idx, 'revision', v_rev));
  return v_res || jsonb_build_object('ecrit', true, 'revision', v_rev, 'operation', case when v_n = 1 then 'declare' else 'revise' end, 'cle', v_cle);
end $function$;

-- ===== P5 r8 — objectif_oublier : r6 + (A) clé UUID serveur + (B) sentinelle et verrou partagé + (D) qualification liée à l'opération exacte
create or replace function public.objectif_oublier(p_membre text, p_fiche text, p_cle text, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_s record; v_obj text; v_emp text; v_hash text; v_res jsonb; v_cles integer := 0; v_avant integer := 0; v_apres integer := 0; v_neutr integer := 0; v_connue boolean;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'))
     or p_cle is null or p_cle !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  v_obj := 'engagement:'||p_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.membre_id=p_membre and q.source='core' and q.qualification='demande_oubli'
                  and q.empreinte = public.nils_qualif_empreinte(p_membre, p_fiche, v_obj, 'oubli', null, p_tour_id, p_op_idx)) then
    return jsonb_build_object('resultat','refuse','motif','oubli_non_qualifie','ecrit',false); end if;
  perform pg_advisory_xact_lock_shared(hashtextextended('engagements|'||p_membre||'|'||p_fiche, 0));
  select * into v_s from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle='engagement:*';
  if found and v_s.oubli_tour_id is not null and (p_tour_id, p_op_idx) <= (v_s.oubli_tour_id, coalesce(v_s.oubli_op,0)) then
    return jsonb_build_object('resultat','obsolete','motif','anterieur_a_un_oubli_total','ecrit',false); end if;
  select exists (select 1 from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle=p_cle)
      or exists (select 1 from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e->>'cle' = p_cle)
      or exists (select 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj) into v_connue;
  if not v_connue then return jsonb_build_object('resultat','refuse','motif','engagement_inconnu','ecrit',false); end if;
  perform 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj for update;
  v_hash := encode(sha256(convert_to('oubli|'||v_obj,'UTF8')),'hex');
  v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', v_obj, p_session, p_tour_id, p_op_idx, 'oubli', v_hash);
  if v_res->>'resultat' <> 'applique' then return v_res || jsonb_build_object('ecrit', false); end if;      -- obsolete / doublon / conflit : AUCUNE suppression
  select coalesce(sum(jsonb_array_length(engagements)),0) into v_avant from public.carnet_joueur where membre_id=p_membre and fiche_id=p_fiche;
  delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle=p_cle;
  get diagnostics v_cles = row_count;
  update public.carnet_joueur set engagements = coalesce((select jsonb_agg(e order by ord) from jsonb_array_elements(engagements) with ordinality t(e,ord) where e->>'cle' is distinct from p_cle),'[]'::jsonb),
         version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche and exists (select 1 from jsonb_array_elements(engagements) e where e->>'cle' = p_cle);
  select coalesce(sum(jsonb_array_length(engagements)),0) into v_apres from public.carnet_joueur where membre_id=p_membre and fiche_id=p_fiche;
  if v_cles <> (v_avant - v_apres) then raise exception 'incoherence_carnet : cle et element non concordants a l oubli (%)', v_emp; end if;
  update public.nils_ordre_evenements set contenu_hash = null where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj and nature='fait' and contenu_hash is not null;
  get diagnostics v_neutr = row_count;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
    values (p_membre, p_fiche, 'engagement', jsonb_build_object('operation','oublie','empreinte_cle',v_emp,'tour_id',p_tour_id,'op_idx',p_op_idx,'existait',(v_cles = 1),'empreintes_neutralisees',v_neutr));
  return v_res || jsonb_build_object('resultat', case when v_cles = 1 then 'oublie' else 'frontiere_posee_sans_contenu' end, 'ecrit', (v_cles = 1), 'operation','oublie', 'empreintes_neutralisees', v_neutr);
end $function$;

-- ===== P6 r8 — engagements_oublier_tout : 4e argument p_op_idx (rang authentifié de l'ordre d'oubli). Corrige le défaut r5–r7 : suppression GLOBALE inconditionnelle
-- (delete de toutes les clés, engagements := '[]') qui effaçait aussi les engagements PLUS RÉCENTS que l'ordre d'oubli. Désormais :
--  1. verrou consultatif EXCLUSIF (membre, fiche) ; 2. frontière posée sur la sentinelle 'engagement:*' au rang (tour, rang) ; 3. pour CHAQUE objet connu (registre ∪ clés ∪ éléments),
--     ordre d'oubli au même (tour, rang) via nils_ordre_appliquer ; suppression de l'objet SI ET SEULEMENT SI le résultat est 'applique' ; 'obsolete' (écriture plus récente) ou
--     'doublon' (rejeu) ne suppriment rien ; tout autre résultat lève une exception (tout ou rien). Aucune heure n'intervient.
create or replace function public.engagements_oublier_tout(p_membre text, p_fiche text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; o record; v_res jsonb; v_sent jsonb; v_cle text; v_supp integer := 0; v_proteges integer := 0; v_doublons integer := 0; v_neutr integer := 0; v_n integer;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$')) or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.membre_id=p_membre and q.source='core' and q.qualification='demande_oubli'
                  and q.empreinte = public.nils_qualif_empreinte(p_membre, p_fiche, 'engagement:*', 'oubli_total', null, p_tour_id, p_op_idx)) then
    return jsonb_build_object('resultat','refuse','motif','oubli_total_non_qualifie','ecrit',false); end if;
  perform pg_advisory_xact_lock(hashtextextended('engagements|'||p_membre||'|'||p_fiche, 0));                        -- exclusif : aucune écriture concurrente de la fiche
  v_sent := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', 'engagement:*', v_t.session_id, p_tour_id, p_op_idx, 'oubli',
                                        encode(sha256(convert_to('oubli_total|engagement:*','UTF8')),'hex'));
  if v_sent->>'resultat' not in ('applique','doublon','obsolete') then raise exception 'oubli_total_sentinelle : %', v_sent->>'resultat'; end if;
  -- r8.1 (T-P6-IDEM) : si la sentinelle rend 'doublon' (rejeu) ou 'obsolete' (ordre plus ancien qu'un oubli total déjà appliqué), RIEN d'autre n'est fait :
  -- ni ordre par objet (sinon des évènements 'obsolete' seraient AJOUTÉS au rejeu pour les objets créés depuis), ni suppression, ni ligne de journal. État, évènements et journal inchangés.
  if v_sent->>'resultat' <> 'applique' then
    return jsonb_build_object('resultat', v_sent->>'resultat', 'ecrit', false, 'supprimes', 0, 'proteges_plus_recents', 0, 'doublons', 0, 'operation','oublie_tout'); end if;
  for o in
    select objet_cle from (
      select objet_cle from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle like 'engagement:%' and objet_cle <> 'engagement:*'
      union select 'engagement:'||cle from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche
      union select 'engagement:'||(e->>'cle') from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e ? 'cle') x
    order by objet_cle
  loop
    perform 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=o.objet_cle for update;
    v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', o.objet_cle, v_t.session_id, p_tour_id, p_op_idx, 'oubli', encode(sha256(convert_to('oubli|'||o.objet_cle,'UTF8')),'hex'));
    if v_res->>'resultat' = 'applique' then
      v_cle := substring(o.objet_cle from 12);
      delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle=v_cle;
      update public.carnet_joueur set engagements = coalesce((select jsonb_agg(e order by ord) from jsonb_array_elements(engagements) with ordinality t(e,ord) where e->>'cle' is distinct from v_cle),'[]'::jsonb),
             version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche and exists (select 1 from jsonb_array_elements(engagements) e where e->>'cle' = v_cle);
      update public.nils_ordre_evenements set contenu_hash = null where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=o.objet_cle and nature='fait' and contenu_hash is not null;
      get diagnostics v_n = row_count; v_neutr := v_neutr + v_n; v_supp := v_supp + 1;
    elsif v_res->>'resultat' = 'obsolete' then v_proteges := v_proteges + 1;         -- écriture plus récente que l'ordre d'oubli : PRÉSERVÉE
    elsif v_res->>'resultat' = 'doublon' then v_doublons := v_doublons + 1;          -- rejeu : rien n'est supprimé une seconde fois
    else raise exception 'oubli_total_incomplet : % sur un objet', v_res->>'resultat';
    end if;
  end loop;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail) values (p_membre, p_fiche, 'engagement', jsonb_build_object('operation','oublie_tout','tour_id',p_tour_id,'op_idx',p_op_idx,
         'sentinelle',v_sent->>'resultat','supprimes',v_supp,'proteges_plus_recents',v_proteges,'doublons',v_doublons,'empreintes_neutralisees',v_neutr));
  return jsonb_build_object('resultat', 'oublie_tout',
         'ecrit', v_supp > 0, 'supprimes', v_supp, 'proteges_plus_recents', v_proteges, 'doublons', v_doublons, 'operation','oublie_tout');
end $function$;

-- ===== P8 r8 — engagement_changer_statut (7 arguments) : r7 + (A) clé UUID + (B) sentinelle et verrou partagé + (D) qualification liée au statut cible, au tour et au rang.
create or replace function public.engagement_changer_statut(p_membre text, p_fiche text, p_cle text, p_statut text, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_s record; v_obj text; v_emp text; v_cur text; v_res jsonb; v_ver integer;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'))
     or p_cle is null or p_cle !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if p_statut is null or p_statut not in ('actif','abandonne','reporte') then return jsonb_build_object('resultat','refuse','motif','statut_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  v_obj := 'engagement:'||p_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  -- (D) liaison exacte : identité, portée (fiche), clé, opération, statut cible, tour, rang ; un report ne peut jamais autoriser un abandon ni une réactivation
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.membre_id=p_membre and q.source='core'
                  and q.qualification = case when p_statut = 'actif' then 'reactivation' else 'changement_statut' end
                  and q.empreinte = public.nils_qualif_empreinte(p_membre, p_fiche, v_obj, 'statut', p_statut, p_tour_id, p_op_idx)) then
    return jsonb_build_object('resultat','refuse','motif','statut_non_qualifie','ecrit',false); end if;
  perform pg_advisory_xact_lock_shared(hashtextextended('engagements|'||p_membre||'|'||p_fiche, 0));
  select * into v_s from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle='engagement:*';
  if found and v_s.oubli_tour_id is not null and (p_tour_id, p_op_idx) <= (v_s.oubli_tour_id, coalesce(v_s.oubli_op,0)) then
    return jsonb_build_object('resultat','obsolete','motif','anterieur_a_un_oubli_total','ecrit',false); end if;
  perform 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj for update;
  select coalesce(e->>'statut','actif') into v_cur from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e->>'cle' = p_cle limit 1;
  if v_cur is null then return jsonb_build_object('resultat','refuse','motif','engagement_inconnu','ecrit',false); end if;
  if v_cur = p_statut then return jsonb_build_object('resultat','inchange','statut',v_cur,'ecrit',false); end if;
  v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', v_obj, p_session, p_tour_id, p_op_idx, 'fait', encode(sha256(convert_to('statut|'||v_obj||'|'||p_statut,'UTF8')),'hex'));
  if v_res->>'resultat' <> 'applique' then return v_res || jsonb_build_object('ecrit', false); end if;
  update public.carnet_joueur c set engagements = (select jsonb_agg(case when e->>'cle' = p_cle then e || jsonb_build_object('statut',p_statut,'statut_le',now(),'statut_tour',p_tour_id) else e end order by ord)
                                                    from jsonb_array_elements(c.engagements) with ordinality t(e,ord)),
         version=c.version+1, maj_le=now(), maj_par=session_user
   where c.membre_id=p_membre and c.fiche_id=p_fiche and exists (select 1 from jsonb_array_elements(c.engagements) e where e->>'cle' = p_cle)
  returning c.version into v_ver;
  if v_ver is null then raise exception 'incoherence_carnet : element absent au changement de statut (%)', v_emp; end if;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
    values (p_membre, p_fiche, 'engagement_statut', jsonb_build_object('operation', case p_statut when 'actif' then 'reactive' when 'abandonne' then 'abandonne' else 'reporte' end,
            'empreinte_cle', v_emp, 'tour_id', p_tour_id, 'op_idx', p_op_idx));
  return v_res || jsonb_build_object('resultat', case p_statut when 'actif' then 'reactive' when 'abandonne' then 'abandonne' else 'reporte' end, 'ecrit', true, 'statut', p_statut, 'statut_precedent', v_cur);
end $function$;
