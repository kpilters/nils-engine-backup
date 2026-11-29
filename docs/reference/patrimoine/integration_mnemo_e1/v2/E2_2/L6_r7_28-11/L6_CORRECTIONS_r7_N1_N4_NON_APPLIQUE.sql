-- L6 r7 (28/11, arbitrages N-1 à N-4 de 09:06) — CORRECTIONS SEULEMENT, à lire avec L6 r6 (74054184…), qui reste la base. NON APPLIQUÉ, NON ESSAYÉ, NON RATIFIÉ. L6 SUSPENDU.
-- Contenu : P6 r7 (droits seulement), P8 r7 (qualifications dédiées, N-2), P9 nouvelle (oubli total contrôlé du carnet, N-3), droits (N-4). Rien d'autre ne change par rapport à r6.

-- ===== P6 r7 — (corps INCHANGÉ depuis r6 ; seuls les droits changent, N-4 : EXECUTE retiré à public et JAMAIS accordé à service_role ; appelée uniquement par P9 et P7, dont le propriétaire reçoit EXECUTE) — engagements_oublier_tout : frontière d'oubli pour TOUS les engagements d'une fiche, puis suppression. Autorité unique d'oubli des engagements = P5 (par clé) + P6 (total).
-- r6 : mêmes gardes que P5 (tour terminé, non masqué, compte non supprimé, qualification 'demande_oubli' source core liée à l'empreinte sha256('oubli_total|'||fiche)) ; neutralisation des empreintes de contenu (C-P5-4) ; résultat 'oublie_tout'.
-- Rang réservé 999 : un oubli total clôt le tour pour ces objets. Session déduite de la ligne du tour.
create or replace function public.engagements_oublier_tout(p_membre text, p_fiche text, p_tour_id bigint)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; o record; v_res jsonb; v_n integer := 0; v_ko integer := 0; v_neutr integer := 0; v_emp text;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$')) or p_tour_id is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.fiche_id is null or v_t.fiche_id <> p_fiche then
    return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  v_emp := encode(sha256(convert_to('oubli_total|'||p_fiche,'UTF8')),'hex');
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.empreinte=v_emp and q.membre_id=p_membre and q.qualification='demande_oubli' and q.source='core') then
    return jsonb_build_object('resultat','refuse','motif','oubli_total_non_qualifie','ecrit',false); end if;
  for o in select objet_cle from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle like 'engagement:%' order by objet_cle for update loop
    v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', o.objet_cle, v_t.session_id, p_tour_id, 999, 'oubli', encode(sha256(convert_to('oubli|'||o.objet_cle,'UTF8')),'hex'));
    if v_res->>'resultat' in ('applique','doublon','obsolete') then v_n := v_n + 1; else v_ko := v_ko + 1; end if;
  end loop;
  if v_ko > 0 then raise exception 'oubli_total_incomplet : % objets non traites', v_ko; end if;   -- tout ou rien
  delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche;
  update public.carnet_joueur set engagements='[]'::jsonb, version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
  update public.nils_ordre_evenements set contenu_hash = null where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle like 'engagement:%' and nature='fait' and contenu_hash is not null;
  get diagnostics v_neutr = row_count;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail) values (p_membre, p_fiche, 'engagement', jsonb_build_object('operation','oublie_tout','objets_au_registre',v_n,'tour_id',p_tour_id,'op_idx',999,'empreintes_neutralisees',v_neutr));
  return jsonb_build_object('resultat','oublie_tout','ecrit',true,'objets_au_registre',v_n,'operation','oublie_tout','empreintes_neutralisees',v_neutr);
end $function$;

-- ===== P8 r7 (remplace P8 r6 ; seul changement : la qualification exigée, arbitrage N-2) — engagement_changer_statut (7 arguments) : AUTORITÉ UNIQUE de changement de statut (C-CV-1). Gardes alignées sur P3 (masque, tour terminé, rang 1–999, clé opaque, journal par empreinte, aucune valeur au journal).
-- Ne modifie JAMAIS le contenu (pas de paramètre de contenu : la surcharge à 8 arguments fusionnait un contenu). Statuts : actif | abandonne | reporte ('modifie' n'est pas un statut du cycle de vie : refusé, point d'arbitrage N-2).
-- Passer à 'actif' depuis abandonne/reporte = RÉACTIVATION EXPLICITE (C-CV-2) ; même statut = 'inchange' sans écriture ni registre. Qualification exigée : 'declaration' ou 'correction', source core, empreinte de la clé nommée (étiquettes dédiées = point N-2).
-- Hash du registre : sha256('statut|'||objet||'|'||statut) : domaine distinct de celui du contenu (P3) : une redéclaration identique après changement de statut est une révision appliquée, pas un doublon.
-- La surcharge à 8 arguments est à fermer à service_role dès que celle-ci est disponible (lot ultérieur, hors 2a-ter, non préparé ici).
create or replace function public.engagement_changer_statut(p_membre text, p_fiche text, p_cle text, p_statut text, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_obj text; v_emp text; v_cur text; v_res jsonb; v_ver integer;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'))
     or p_cle is null or p_cle !~ '^[a-z0-9][a-z0-9_-]{0,63}$' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if p_statut is null or p_statut not in ('actif','abandonne','reporte') then
    return jsonb_build_object('resultat','refuse','motif','statut_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  v_obj := 'engagement:'||p_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  -- N-2 (r7) : 'declaration' et 'correction' qualifient un CONTENU ; un changement de statut n'en est pas un. Qualifications dédiées (lot de schéma 2g) :
  --   abandonne / reporte -> 'changement_statut' ; actif (réactivation explicite) -> 'reactivation'. Source core seule. Empreinte = clé nommée.
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.empreinte=v_emp and q.membre_id=p_membre and q.source = 'core'
                  and q.qualification = case when p_statut = 'actif' then 'reactivation' else 'changement_statut' end) then
    return jsonb_build_object('resultat','refuse','motif','statut_non_qualifie','ecrit',false); end if;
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


-- ===== P9 r7 (NOUVELLE, N-3) — carnet_oublier_tout : OUBLI TOTAL CONTRÔLÉ DU CARNET d'une fiche (lignes, blocs, éléments à confirmer, engagements avec frontière).
-- Remplace pour service_role la voie « p_cles NULL » de carnet_oublier(4), qui sera fermée par 2a-ter. Distinct de l'EFFACEMENT DE COMPTE (procédure v2, nils_comptes_supprimes : refus définitif
-- de toute opération future du membre, suppression de tout le compte) : ici, le compte et ses autres fiches restent ; la fiche reste utilisable ; seule la mémoire de cette fiche est vidée.
-- Gardes : déléguées à P6, appelée EN PREMIER avec les mêmes arguments (compte non supprimé, tour du membre, de la session et de la fiche, terminé, non masqué, qualification
-- 'demande_oubli' source core d'empreinte sha256('oubli_total|'||fiche)). Si P6 ne rend pas 'oublie_tout', rien n'est touché. Ensuite, dans la MÊME transaction :
-- lignes et blocs vidés, oubli_avant posé (frontière des lignes déjà utilisée par la lecture), curseur avancé, éléments à confirmer supprimés, journal sans contenu.
-- Propriétaire cible : mnemo_carnet_proprietaire (déjà propriétaire de carnet_oublier, droits existants sur ces tables : aucun droit de table nouveau). EXECUTE : service_role seul.
create or replace function public.carnet_oublier_tout(p_membre text, p_fiche text, p_tour_id bigint)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_res jsonb; v_n integer := 0; v_conf integer := 0;
begin
  v_res := public.engagements_oublier_tout(p_membre, p_fiche, p_tour_id);          -- gardes et frontière des engagements
  if v_res->>'resultat' is distinct from 'oublie_tout' then return v_res || jsonb_build_object('ecrit', false, 'portee', 'carnet'); end if;
  update public.carnet_joueur set bloc_chat='', bloc_complet='', lignes='[]'::jsonb, engagements='[]'::jsonb, version=version+1, maj_le=now(), maj_par=session_user,
         oubli_avant=now(), curseur_lecture=greatest(curseur_lecture, p_tour_id)
   where membre_id=p_membre and fiche_id=p_fiche;
  get diagnostics v_n = row_count;
  delete from public.carnet_a_confirmer where membre_id=p_membre and fiche_id=p_fiche;
  get diagnostics v_conf = row_count;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
    values (p_membre, p_fiche, 'oubli', jsonb_build_object('portee','carnet_fiche','tour_id',p_tour_id,'carnet_present',(v_n = 1),'a_confirmer_supprimes',v_conf,'objets_engagement',(v_res->>'objets_au_registre')::int));
  return jsonb_build_object('resultat','carnet_oublie','ecrit',true,'portee','carnet_fiche','carnet_present',(v_n = 1),'objets_engagement',(v_res->>'objets_au_registre')::int);
end $function$;


-- ===== DROITS r7 (N-4) — à appliquer avec la section D du fichier rôle (sous GO distinct). Aucun accès non contrôlé à P6.
-- revoke all on function public.engagements_oublier_tout(text,text,bigint) from public;              -- P6 : jamais service_role
-- grant execute on function public.engagements_oublier_tout(text,text,bigint) to mnemo_carnet_proprietaire;   -- appelée par P9 et P7 uniquement (propriétaire mnemo_carnet_proprietaire)
-- alter function public.carnet_oublier_tout(text,text,bigint) owner to mnemo_carnet_proprietaire;
-- revoke all on function public.carnet_oublier_tout(text,text,bigint) from public; grant execute on function public.carnet_oublier_tout(text,text,bigint) to service_role;
-- Remplace la note H3 du rôle r6 (qui accordait EXECUTE de P6 à service_role) : retirée.
-- Point SECURITY : P6 (propriétaire nils_engagement_proprietaire, NOINHERIT) appelée par un DEFINER de mnemo_carnet_proprietaire : l'appel s'exécute avec les droits de P6 (son propriétaire), seul EXECUTE est requis côté appelant.
