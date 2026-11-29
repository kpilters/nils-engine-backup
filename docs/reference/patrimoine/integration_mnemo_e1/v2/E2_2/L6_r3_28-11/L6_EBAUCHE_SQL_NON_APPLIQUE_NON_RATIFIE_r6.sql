-- L6 (C5-DB + C-8) — ÉBAUCHE SQL PRÉPARATOIRE r6 (28/11, réconciliation du verdict SECURITY v4 — VERDICT_SECURITY_REVUE_V4_2026-11-28.md 2e1d767e…). NON APPLIQUÉE, NON ESSAYÉE, NON RATIFIÉE. L6 reste SUSPENDU.
-- Remplace r5 (écart de nom : le fichier « r5 » portait l'en-tête « r3 »). Seule l'empreinte du fichier identifie la version.
-- Intègre : C-2e-5 (P1/P3/P5/P6/P8 sur le même prédicat, aucun « | » dans les composants de event_id) ; C-P5-1..6 ; C-CV-1 (P8 = autorité unique de statut) ; C-CV-2 (aucune réactivation implicite : P3 refuse « statut » en entrée et le conserve à la révision ; réactivation = P8 explicite) ; validation du contenu en P3 ; clé opaque ; reprise après oubli : source core seule.
-- P2 : corps INCHANGÉ (ratifié, 866f64a8…) ; l'encodage de event_id n'est donc pas modifié : l'absence de « | » est garantie par format dans les appelants (alternative, encodage préfixé par la longueur, écartée car elle modifierait P2).
-- Pièces : P1 inscription de portée ; P2 correctif A-6 ; P3 objectif_declarer (7 args) ; P5 objectif_oublier ; P6 engagements_oublier_tout ; P7 carnet_oublier(4) convergée (esquisse) ; P8 engagement_changer_statut (7 args).
-- Ordre d'application (sous GO distincts, après validation fonctionnelle avec le conducteur) : lot 2e r6 -> rôle et droits r6 -> P1 -> P2 -> P3 -> P8 -> P5 -> P6 -> P7 ; le lot 2a-ter n'est joué qu'après disponibilité effective de P5/P6.
-- Retours arrière : DROP FUNCTION des nouvelles fonctions ; P2 corps e5fe99d0f8d90b5d60f281f1263000bc ; rôle/droits : fichier de retour du rôle.

-- ===== P1 r6 — nils_tour_inscrire_portee : seule voie d'écriture de fiche_id. Alignée sur le prédicat du lot 2e r6 (C-2e-5) : même liste blanche ASCII, 1 à 100 caractères, aucun « | » (composants de event_id), `_compte` posé par le serveur seulement.
-- Propriétaire cible : nils_ordre_proprietaire. Droits : GRANT UPDATE (fiche_id) + politique RLS d'UPDATE : voir le fichier rôle/droits r6 (§A). EXECUTE : service_role seulement.
create or replace function public.nils_tour_inscrire_portee(p_session text, p_tour_id bigint, p_membre text, p_portee text, p_fiche text default null)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_f text; v_t record;
begin
  if p_session is null or p_tour_id is null or p_membre is null or p_portee is null or length(p_membre)=0 or position('|' in p_membre)>0 then
    return jsonb_build_object('resultat','refuse','motif','requete_invalide'); end if;
  if p_portee = 'compte' then
    if p_fiche is not null then return jsonb_build_object('resultat','refuse','motif','fiche_interdite_en_portee_compte'); end if;
    v_f := '_compte';                                   -- constante posée par le serveur : jamais fournie par l'appelant
  elsif p_portee = 'fiche' then
    if p_fiche is null or char_length(p_fiche) not between 1 and 100 or p_fiche !~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$' then
      return jsonb_build_object('resultat','refuse','motif','fiche_invalide'); end if;   -- refus propre (et non exception 23514) ; `_compte` et tout préfixe « _ » sont exclus par le premier caractère
    v_f := p_fiche;
  else
    return jsonb_build_object('resultat','refuse','motif','portee_invalide');
  end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime'); end if;
  select id, statut, fiche_id into v_t from public.nils_orch_tours
   where id = p_tour_id and session_id = p_session and membre_id = p_membre for update;
  if not found then return jsonb_build_object('resultat','refuse','motif','tour_non_verifiable'); end if;
  if v_t.statut <> 'en_cours' then return jsonb_build_object('resultat','refuse','motif','statut_non_inscriptible'); end if;
  if v_t.fiche_id is null then
    update public.nils_orch_tours set fiche_id = v_f where id = p_tour_id;
    return jsonb_build_object('resultat','inscrite','tour_id',p_tour_id,'portee',p_portee);
  elsif v_t.fiche_id = v_f then
    return jsonb_build_object('resultat','doublon','tour_id',p_tour_id,'portee',p_portee);
  end if;
  return jsonb_build_object('resultat','conflit','motif','portee_deja_inscrite_differente','tour_id',p_tour_id);
end $function$;

-- ===== P2 — correctif A-6 de nils_ordre_appliquer : le doublon « même contenu dans le même tour » se compare au DERNIER événement de l'objet dans ce tour
-- (corps actuel md5 e5fe99d0f8d90b5d60f281f1263000bc ; retour arrière = ce corps). Seul le second contrôle de doublon change. Propriétaire, ACL et invocateur inchangés.
-- A-7 (frontière stricte) N'EST PAS traité ici : il l'est dans les fonctions gardées (P3), avant l'appel du registre, comme l'exige SECURITY.
create or replace function public.nils_ordre_appliquer(p_membre text, p_fiche text, p_composant text, p_objet text, p_session text, p_tour_id bigint, p_op_idx integer, p_nature text, p_contenu_hash text)
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
declare v_t record; v_r record; v_ev text; v_old record; v_res text; v_motif text;
begin
  if p_membre is null or p_composant is null or p_objet is null or p_nature not in ('fait','oubli') then
    return jsonb_build_object('resultat','refuse','motif','requete_invalide','enregistre',false); end if;
  if p_tour_id is null or p_op_idx is null then return jsonb_build_object('resultat','refuse','motif','ordre_absent','enregistre',false); end if;
  if p_tour_id <= 0 or p_op_idx < 0 then return jsonb_build_object('resultat','refuse','motif','ordre_invalide','enregistre',false); end if;
  if p_fiche is null then return jsonb_build_object('resultat','refuse','motif','fiche_absente','enregistre',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime','enregistre',false); end if;
  select id, membre_id, session_id, statut, fiche_id into v_t from public.nils_orch_tours where id = p_tour_id;
  if not found or v_t.membre_id is distinct from p_membre or v_t.session_id is distinct from p_session or v_t.statut not in ('en_cours','termine') then
    return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','enregistre',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id is distinct from p_fiche then
    return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','enregistre',false); end if;
  insert into public.nils_ordre_registre (membre_id, fiche_id, composant, objet_cle) values (p_membre, p_fiche, p_composant, p_objet) on conflict do nothing;
  select * into v_r from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet for update;
  v_ev := p_membre||'|'||p_fiche||'|'||p_composant||'|'||p_objet||'|'||p_tour_id||'|'||p_op_idx;
  select * into v_old from public.nils_ordre_evenements where event_id = v_ev;
  if found then
    if v_old.contenu_hash is not distinct from p_contenu_hash then
      return jsonb_build_object('resultat','doublon','precedent',v_old.resultat,'enregistre',v_old.resultat='applique'); end if;
    return jsonb_build_object('resultat','conflit','motif','meme_ordinal_contenu_different','enregistre',false);
  end if;
  -- A-6 : comparer au DERNIER événement de l'objet dans ce tour (et non à n'importe quel événement antérieur du tour)
  select * into v_old from public.nils_ordre_evenements
   where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet and tour_id=p_tour_id
   order by op_idx desc limit 1;
  if found and v_old.contenu_hash is not distinct from p_contenu_hash and v_old.nature = p_nature then
    return jsonb_build_object('resultat','doublon','motif','op_idx_different_meme_contenu','precedent',v_old.resultat,'enregistre',v_old.resultat='applique');
  end if;
  if v_r.oubli_tour_id is not null and (p_tour_id, p_op_idx) <= (v_r.oubli_tour_id, coalesce(v_r.oubli_op,0)) then
    v_res := 'obsolete'; v_motif := 'anterieur_a_un_oubli';
  elsif v_r.dernier_tour_id is not null and (p_tour_id, p_op_idx) < (v_r.dernier_tour_id, coalesce(v_r.dernier_op,0)) then
    v_res := 'obsolete'; v_motif := 'anterieur_a_une_ecriture_plus_recente';
  else
    v_res := 'applique';
    if p_nature = 'oubli' then
      update public.nils_ordre_registre set oubli_tour_id=p_tour_id, oubli_op=p_op_idx, dernier_tour_id=p_tour_id, dernier_op=p_op_idx, dernier_hash=null, maj_le=clock_timestamp() where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet;
    else
      update public.nils_ordre_registre set dernier_tour_id=p_tour_id, dernier_op=p_op_idx, dernier_hash=p_contenu_hash, oubli_tour_id=null, oubli_op=null, maj_le=clock_timestamp() where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet;
    end if;
  end if;
  insert into public.nils_ordre_evenements (event_id, membre_id, fiche_id, composant, objet_cle, tour_id, op_idx, nature, contenu_hash, resultat, motif) values (v_ev, p_membre, p_fiche, p_composant, p_objet, p_tour_id, p_op_idx, p_nature, p_contenu_hash, v_res, v_motif);
  return jsonb_build_object('resultat',v_res,'motif',v_motif,'event_id',v_ev,'enregistre',v_res='applique');
end $function$;

-- ===== P3 r6 — objectif_declarer gardée (7 arguments), D1 (révision explicite : identité conservée, contenu remplacé, compteur de révision), Q1/Q2/Q3, D4.
-- Propriétaire cible : rôle dédié nils_engagement_proprietaire (D3 arbitré). search_path vide, SECURITY DEFINER, EXECUTE service_role seulement. L'ancienne surcharge à 4 arguments reste jusqu'à L7 (2c-bis).
-- Atomicité : clé, élément du carnet, journal et registre dans la MÊME transaction. Après un 'applique' du registre, TOUTE incohérence LÈVE une exception (rollback), jamais un return : un return validerait le registre sans l'écriture du carnet.
-- Ordre des verrous (A-5) : tour (FOR SHARE) -> ligne du registre (FOR UPDATE, sans l'insérer) -> registre (appel) -> carnet. Aucune écriture sur un refus : le registre n'est créé que par l'appel qui applique.
-- D4 : maj_par = session_user enregistre le LOGIN SQL de connexion ; ce n'est PAS la provenance applicative (voir TR-1..TR-4 et risque R-S2).
-- Q1 : le contenu précédent n'est jamais conservé (ni dans le carnet, ni au registre : empreinte seule, ni au journal : empreinte de la clé et ordinaux seulement). Q2 : la clé d'engagement (carnet_engagement_cles) est l'identité technique ; elle est SUPPRIMÉE par l'oubli (carnet_oublier(4), lu le 28/11) ; la frontière d'oubli est portée par le registre (oubli_tour_id / oubli_op). Q3 : une révision ordinaire n'exige aucune qualification.
create or replace function public.objectif_declarer(p_membre text, p_fiche text, p_cle text, p_engagement jsonb, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_r record; v_obj text; v_emp text; v_hash text; v_res jsonb; v_n integer := 0; v_rev integer := 0; v_existe boolean;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null or p_cle is null
     or p_cle !~ '^[a-z0-9][a-z0-9_-]{0,63}$'                                  -- C-P5-5 : clé opaque générée par CORE, jamais dérivée du texte du joueur
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'))   -- C-2e-5 : même prédicat que le lot 2e (donc aucun « | » dans event_id)
     or p_engagement is null or jsonb_typeof(p_engagement)<>'object' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  -- D1/A-4 : contenu validé (objet, taille plafonnée, champs réservés interdits en entrée : ils sont posés ou conservés par la fonction, jamais fournis ; « statut » ne change que par engagement_changer_statut)
  if length(p_engagement::text) > 4000 or (select count(*) from jsonb_object_keys(p_engagement)) > 32
     or p_engagement ?| array['cle','le','revise_le','revision','statut','statut_le','statut_tour'] then
    return jsonb_build_object('resultat','refuse','motif','contenu_invalide','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then   -- 0 = oubli de ligne, 1000 = carnet : rangs réservés ; opérations d'engagement : 1..999
    return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','ecrit',false); end if;   -- A-1 / D2 : égalité stricte ; un tour = une portée
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;   -- A-4
  v_obj := 'engagement:'||p_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  v_hash := encode(sha256(convert_to(p_engagement::text,'UTF8')),'hex');                 -- jsonb::text = forme normalisée
  -- Verrou de la ligne du registre si elle existe (A-5) : lecture de la frontière d'oubli et du dernier contenu sous verrou
  select * into v_r from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj for update;
  if found and v_r.oubli_tour_id is not null then
    -- A-7 : frontière stricte, AVANT le registre. Une révision ne lève JAMAIS la frontière ; seule une reprise qualifiée (tour STRICTEMENT postérieur + déclaration/correction de même empreinte, source core seule : verdict SECURITY v4 §7 Q3) le fait.
    if p_tour_id <= v_r.oubli_tour_id then return jsonb_build_object('resultat','obsolete','motif','tour_non_posterieur_a_la_frontiere_d_oubli','ecrit',false); end if;
    if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.empreinte=v_emp and q.membre_id=p_membre
                    and q.qualification in ('declaration','correction') and q.source = 'core') then
      return jsonb_build_object('resultat','refuse','motif','reprise_non_qualifiee','ecrit',false); end if;
  elsif found and v_r.dernier_hash is not distinct from v_hash then
    -- D1 : même contenu que la dernière valeur appliquée de l'objet (hors frontière) = doublon, rien n'est écrit
    return jsonb_build_object('resultat','doublon','motif','contenu_identique','ecrit',false); end if;
  v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', v_obj, p_session, p_tour_id, p_op_idx, 'fait', v_hash);
  if v_res->>'resultat' <> 'applique' then
    return v_res || jsonb_build_object('ecrit', false);   -- doublon, obsolete, conflit, refuse : aucune écriture (le registre n'a rien appliqué)
  end if;
  -- ===== le registre a appliqué : tout ce qui suit est atomique ; toute anomalie lève une exception
  insert into public.carnet_engagement_cles(membre_id, fiche_id, cle) values (p_membre, p_fiche, p_cle) on conflict do nothing;
  get diagnostics v_n = row_count;                                                       -- entier : 1 = clé nouvelle, 0 = clé existante
  insert into public.carnet_joueur(membre_id, fiche_id, maj_par) values (p_membre, p_fiche, session_user) on conflict (membre_id, fiche_id) do nothing;
  select exists (select 1 from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e->>'cle' = p_cle) into v_existe;
  if v_n = 1 then
    if v_existe then raise exception 'incoherence_carnet : element deja present pour une cle nouvelle (%)', v_emp; end if;
    v_rev := 0;     -- première déclaration, ou reprise légitime après oubli (la clé avait été supprimée) : revision 0
    update public.carnet_joueur set engagements = engagements || jsonb_build_array(p_engagement || jsonb_build_object('cle',p_cle,'le',now(),'revision',0)),
           version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
  else
    if not v_existe then raise exception 'incoherence_carnet : cle sans element (%)', v_emp; end if;
    -- D1 : révision — le contenu est REMPLACÉ (pas fusionné), la clé et la date de création sont conservées, revise_le et revision sont mis à jour
    update public.carnet_joueur set engagements = (
             select coalesce(jsonb_agg(case when e->>'cle' = p_cle
                      then p_engagement || jsonb_build_object('cle',p_cle,'le',e->'le','revise_le',now(),'revision',coalesce((e->>'revision')::int,0)+1)
                           || case when e ? 'statut' then jsonb_build_object('statut',e->'statut','statut_le',e->'statut_le','statut_tour',e->'statut_tour') else '{}'::jsonb end   -- r5/r6 (propriété de cycle de vie V-1) : une révision de contenu ne change JAMAIS le statut (abandon, report) ; le statut ne change que par engagement_changer_statut
                      else e end order by ord), '[]'::jsonb)
               from jsonb_array_elements(engagements) with ordinality t(e,ord)),
           version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche
    returning (select (e->>'revision')::int from jsonb_array_elements(engagements) e where e->>'cle' = p_cle limit 1) into v_rev;
  end if;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
    values (p_membre, p_fiche, 'engagement', jsonb_build_object('operation', case when v_n = 1 then 'declare' else 'revise' end,
            'empreinte_cle', v_emp, 'tour_id', p_tour_id, 'op_idx', p_op_idx, 'revision', v_rev));   -- aucune valeur, aucune clé en clair
  return v_res || jsonb_build_object('ecrit', true, 'revision', v_rev, 'operation', case when v_n = 1 then 'declare' else 'revise' end);
end $function$;

-- ===== P5 r6 — objectif_oublier : oubli d'un engagement par clé, routé par le registre d'ordre. Intègre C-P5-1 à C-P5-6 (verdict SECURITY v4 §3).
-- C-P5-1 qualification 'demande_oubli' de source core SEULE (l'oubli est irréversible, JEV n'est pas une autorité). C-P5-2 clé inconnue refusée AVANT le registre, sauf ligne de registre existante (clé supprimée par la voie de contournement : poser la frontière est alors le bon comportement).
-- C-P5-3 résultats distincts : oublie | frontiere_posee_sans_contenu | doublon | obsolete | refuse (jamais « applique » pour un no-op). C-P5-4 les empreintes de contenu des événements 'fait' de l'objet sont neutralisées (contenu_hash = NULL) dans la même transaction ;
-- l'événement d'oubli lui-même garde son empreinte constante (sans contenu) : le rejeu idempotent du même oubli reste un doublon. Conséquence acceptée : un ancien rejeu 'fait' est rendu « conflit » (sans écriture) et non « obsolete ».
-- C-P5-5 clé opaque ^[a-z0-9][a-z0-9_-]{0,63}$ générée par CORE. C-P5-6 cible explicite : la qualification est liée à l'empreinte de la clé nommée ; un référent anaphorique ne peut pas produire cette qualification (contrat CORE A-3).
-- Même ordre des verrous que P3 : tour (FOR SHARE) -> ligne du registre (FOR UPDATE) -> registre (appel) -> carnet. Après l'application par le registre, toute anomalie LÈVE une exception (annulation complète).
create or replace function public.objectif_oublier(p_membre text, p_fiche text, p_cle text, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_obj text; v_emp text; v_hash text; v_res jsonb; v_cles integer := 0; v_avant integer := 0; v_apres integer := 0; v_neutr integer := 0; v_connue boolean;
begin
  if p_membre is null or length(p_membre)=0 or position('|' in p_membre)>0 or p_fiche is null
     or not (p_fiche = '_compte' or (char_length(p_fiche) between 1 and 100 and p_fiche ~ '^[A-Za-z0-9][A-Za-z0-9._:-]*$'))
     or p_cle is null or p_cle !~ '^[a-z0-9][a-z0-9_-]{0,63}$' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides','ecrit',false); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide','ecrit',false); end if;
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime','ecrit',false); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','ecrit',false); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable','ecrit',false); end if;
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable','ecrit',false); end if;
  v_obj := 'engagement:'||p_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.empreinte=v_emp and q.membre_id=p_membre
                  and q.qualification = 'demande_oubli' and q.source = 'core') then
    return jsonb_build_object('resultat','refuse','motif','oubli_non_qualifie','ecrit',false); end if;                       -- C-P5-1
  select exists (select 1 from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle=p_cle)
      or exists (select 1 from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e->>'cle' = p_cle)
      or exists (select 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj) into v_connue;
  if not v_connue then return jsonb_build_object('resultat','refuse','motif','engagement_inconnu','ecrit',false); end if;      -- C-P5-2 : avant le registre, aucune frontière posée pour une clé inconnue
  perform 1 from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj for update;
  v_hash := encode(sha256(convert_to('oubli|'||v_obj,'UTF8')),'hex');                   -- contenu constant : le rejeu d'un même oubli est un doublon
  v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', v_obj, p_session, p_tour_id, p_op_idx, 'oubli', v_hash);
  if v_res->>'resultat' <> 'applique' then return v_res || jsonb_build_object('ecrit', false); end if;   -- doublon, obsolete, conflit, refuse : rien n'est écrit
  -- ===== le registre a appliqué la frontière : suppression atomique du contenu
  select coalesce(sum(jsonb_array_length(engagements)),0) into v_avant from public.carnet_joueur where membre_id=p_membre and fiche_id=p_fiche;
  delete from public.carnet_engagement_cles where membre_id=p_membre and fiche_id=p_fiche and cle=p_cle;
  get diagnostics v_cles = row_count;
  update public.carnet_joueur set engagements = coalesce((select jsonb_agg(e order by ord) from jsonb_array_elements(engagements) with ordinality t(e,ord) where e->>'cle' is distinct from p_cle),'[]'::jsonb),
         version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche and exists (select 1 from jsonb_array_elements(engagements) e where e->>'cle' = p_cle);
  select coalesce(sum(jsonb_array_length(engagements)),0) into v_apres from public.carnet_joueur where membre_id=p_membre and fiche_id=p_fiche;
  if v_cles <> (v_avant - v_apres) then raise exception 'incoherence_carnet : cle et element non concordants a l oubli (%)', v_emp; end if;   -- 0/0 ou 1/1
  if exists (select 1 from public.carnet_joueur c, jsonb_array_elements(c.engagements) e where c.membre_id=p_membre and c.fiche_id=p_fiche and e->>'cle' = p_cle) then
    raise exception 'incoherence_carnet : element encore present apres oubli (%)', v_emp; end if;
  update public.nils_ordre_evenements set contenu_hash = null                            -- C-P5-4 : 17e politique d'UPDATE (colonne contenu_hash seule, with check contenu_hash is null)
   where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj and nature='fait' and contenu_hash is not null;
  get diagnostics v_neutr = row_count;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail)
    values (p_membre, p_fiche, 'engagement', jsonb_build_object('operation','oublie','empreinte_cle',v_emp,'tour_id',p_tour_id,'op_idx',p_op_idx,'existait',(v_cles = 1),'empreintes_neutralisees',v_neutr));
  return v_res || jsonb_build_object('resultat', case when v_cles = 1 then 'oublie' else 'frontiere_posee_sans_contenu' end,   -- C-P5-3 : jamais « applique » pour un no-op
                                     'ecrit', (v_cles = 1), 'operation','oublie', 'empreintes_neutralisees', v_neutr);
end $function$;

-- ===== P6 r6 — engagements_oublier_tout : frontière d'oubli pour TOUS les engagements d'une fiche, puis suppression. Autorité unique d'oubli des engagements = P5 (par clé) + P6 (total).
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

-- ===== P7 r6 (NOUVELLE, ESQUISSE pour SECURITY) — carnet_oublier(4) convergée : même signature, mêmes autres effets (lignes, bloc, a_confirmer, curseur, oubli_avant), mais :
--   (a) p_cles NON NULL : refus pour toute clé qui est une clé d'engagement connue ou portée par le carnet (l'oubli par clé d'engagement passe par objectif_oublier, seule autorité) ;
--   (b) p_cles NULL (oubli total) : appel d'engagements_oublier_tout AVANT de vider le carnet (frontière puis suppression, atomiques) ; p_tour_id devient OBLIGATOIRE pour l'oubli total (sinon refus).
-- Corps non appliqué ; la fonction actuelle n'est pas modifiée. Prérequis : inventaire des appelants (workflows n8n, pilote Mnémo, service_role) — voir dossier §13.
create or replace function public.carnet_oublier(p_membre text, p_fiche text, p_cles text[] default null::text[], p_tour_id bigint default null::bigint)
 returns integer
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare n integer := 0;
begin
  if p_fiche is null or length(p_fiche)=0 then raise exception 'fiche requise'; end if;
  if p_cles is not null then
    raise exception 'oubli_par_cle_d_engagement_refuse : utiliser objectif_oublier (autorite unique, ordre et frontiere)';
  end if;
  if p_tour_id is null then raise exception 'oubli_total_sans_tour_refuse : p_tour_id obligatoire'; end if;
  if (select (public.engagements_oublier_tout(p_membre, p_fiche, p_tour_id))->>'resultat') is distinct from 'oublie_tout' then raise exception 'oubli_total_engagements_non_applique'; end if;
  update public.carnet_joueur set bloc_chat='', bloc_complet='', lignes='[]'::jsonb, engagements='[]'::jsonb, version=version+1, maj_le=now(), maj_par=session_user,
         oubli_avant=now(), curseur_lecture=greatest(curseur_lecture, coalesce(p_tour_id,0))
   where membre_id=p_membre and fiche_id=p_fiche;
  get diagnostics n = row_count;
  delete from public.carnet_a_confirmer where membre_id=p_membre and fiche_id=p_fiche;
  insert into public.carnet_journal(membre_id, fiche_id, action, detail) values (p_membre, p_fiche, 'oubli', jsonb_build_object('portee','tout','n_cles',0));
  return n;
end $function$;

-- ===== P8 r6 (NOUVELLE) — engagement_changer_statut (7 arguments) : AUTORITÉ UNIQUE de changement de statut (C-CV-1). Gardes alignées sur P3 (masque, tour terminé, rang 1–999, clé opaque, journal par empreinte, aucune valeur au journal).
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
  if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.empreinte=v_emp and q.membre_id=p_membre
                  and q.qualification in ('declaration','correction') and q.source = 'core') then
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

