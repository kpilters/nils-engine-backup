-- L6 (C5-DB + C-8) — ÉBAUCHE SQL PRÉPARATOIRE. NON APPLIQUÉE, NON ESSAYÉE, NON RATIFIÉE, fixtures NON figées.
-- Rôle de ce fichier : soumettre à SECURITY la forme des quatre pièces (amendements A-1…A-7 intégrés). Rien ici n'est une décision : voir L6_DOSSIER_PREPARATOIRE_28-11.md (points ouverts D1…D6).
-- Prérequis de passage à un essai annulé : JEV-C5-M3 analysé, C5-T3 déposé et relu, ratification du schéma de droits (§ ACL du dossier). Chaque pièce a son retour arrière (DROP / ancien corps).
-- Pièces : (P1) inscription de portée ; (P2) correctif A-6 du registre ; (P3) objectif_declarer gardée à 7 arguments ; (P4) réservation du préfixe « _ » (lot 2e, empreinte propre).

-- ===== P1 — nils_tour_inscrire_portee : seule voie d'écriture de fiche_id (portée explicite, constante `_compte` posée par le serveur)
-- Propriétaire cible : nils_ordre_proprietaire (+ GRANT UPDATE (fiche_id) ON nils_orch_tours TO nils_ordre_proprietaire : droit à ratifier). EXECUTE : service_role seulement.
create or replace function public.nils_tour_inscrire_portee(p_session text, p_tour_id bigint, p_membre text, p_portee text, p_fiche text default null)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_f text; v_t record;
begin
  if p_session is null or p_tour_id is null or p_membre is null or p_portee is null then
    return jsonb_build_object('resultat','refuse','motif','requete_invalide'); end if;
  if p_portee = 'compte' then
    if p_fiche is not null then return jsonb_build_object('resultat','refuse','motif','fiche_interdite_en_portee_compte'); end if;
    v_f := '_compte';                                   -- constante posée par le serveur : jamais fournie par l'appelant
  elsif p_portee = 'fiche' then
    if p_fiche is null or length(p_fiche) = 0 or length(p_fiche) > 100 or p_fiche <> btrim(p_fiche) or left(p_fiche,1) = '_' then
      return jsonb_build_object('resultat','refuse','motif','fiche_invalide'); end if;   -- réservé : tout nom commençant par « _ » (dont _compte, _COMPTE)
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

-- ===== P3 (révisée 28/11 03h : arbitrage D1 — révision explicite d'un engagement existant ; l'oubli reste une opération distincte) — objectif_declarer gardée (7 arguments) : A-3 (DEFINER, propriétaire dédié à droits minimaux, search_path vide, EXECUTE service_role seulement), A-4 (tour termine, non masqué), A-5, A-7
-- Propriétaire cible : NON DÉCIDÉ (D3) — option recommandée : rôle dédié `nils_engagement_proprietaire` avec les seuls droits listés au dossier. L'ancienne surcharge à 4 arguments reste en place jusqu'à L7 (2c-bis).
-- Les écritures (clé, carnet) et l'inscription au registre se font dans la MÊME transaction : si l'une échoue, rien ne persiste.
create or replace function public.objectif_declarer(p_membre text, p_fiche text, p_cle text, p_engagement jsonb, p_session text, p_tour_id bigint, p_op_idx integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare v_t record; v_r record; v_obj text; v_emp text; v_hash text; v_res jsonb; v_nouveau boolean;
begin
  if p_membre is null or length(p_membre)=0 or p_fiche is null or length(p_fiche)=0 or p_cle is null or length(p_cle)=0
     or p_engagement is null or jsonb_typeof(p_engagement)<>'object' or p_session is null or p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','arguments_invalides'); end if;
  if p_op_idx < 1 or p_op_idx >= 1000 then   -- 0 = oubli de ligne, 1000 = carnet : rangs réservés ; rang_op des opérations d'engagement : 1..999
    return jsonb_build_object('resultat','refuse','motif','rang_op_reserve_ou_invalide'); end if;
  select id, membre_id, session_id, statut, fiche_id, masque_memoire into v_t from public.nils_orch_tours where id = p_tour_id for share;
  if not found or v_t.membre_id <> p_membre or v_t.session_id <> p_session then return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable'); end if;
  if v_t.fiche_id is null or v_t.fiche_id <> p_fiche then return jsonb_build_object('resultat','refuse','motif','fiche_non_verifiable'); end if;   -- A-1 : égalité stricte, NULL jamais équivalent
  if v_t.statut <> 'termine' or v_t.masque_memoire then return jsonb_build_object('resultat','refuse','motif','tour_non_consolidable'); end if;   -- A-4
  v_obj := 'engagement:'||p_cle;
  v_emp := encode(sha256(convert_to(v_obj,'UTF8')),'hex');
  v_hash := encode(sha256(convert_to(p_engagement::text,'UTF8')),'hex');                 -- jsonb::text = forme normalisée
  -- A-7 : frontière stricte, vérifiée AVANT le registre. Reprise après oubli = tour STRICTEMENT postérieur + qualification déclaration/correction de même empreinte (source core ou jev).
  select oubli_tour_id into v_r from public.nils_ordre_registre where membre_id=p_membre and fiche_id=p_fiche and composant='engagements' and objet_cle=v_obj;
  if v_r.oubli_tour_id is not null then
    if p_tour_id <= v_r.oubli_tour_id then return jsonb_build_object('resultat','obsolete','motif','tour_non_posterieur_a_la_frontiere_d_oubli'); end if;
    if not exists (select 1 from public.nils_tour_qualification q where q.tour_id=p_tour_id and q.empreinte=v_emp and q.membre_id=p_membre
                    and q.qualification in ('declaration','correction') and q.source in ('core','jev')) then
      return jsonb_build_object('resultat','refuse','motif','reprise_non_qualifiee'); end if;
  end if;
  v_res := public.nils_ordre_appliquer(p_membre, p_fiche, 'engagements', v_obj, p_session, p_tour_id, p_op_idx, 'fait', v_hash);
  if v_res->>'resultat' = 'applique' then
    insert into public.carnet_engagement_cles(membre_id, fiche_id, cle) values (p_membre, p_fiche, p_cle) on conflict do nothing;
    get diagnostics v_nouveau = row_count;
    insert into public.carnet_joueur(membre_id, fiche_id, maj_par) values (p_membre, p_fiche, session_user) on conflict (membre_id, fiche_id) do nothing;
    if v_nouveau then   -- D1 : première déclaration de l'objectif
      update public.carnet_joueur set engagements = engagements || jsonb_build_array(p_engagement || jsonb_build_object('cle',p_cle,'le',now(),'revision',0)),
             version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
    else                -- D1 : révision explicite — l'identité (clé) et la date de création sont conservées, le contenu est remplacé, le compteur de révision augmente
      update public.carnet_joueur set engagements = (
               select coalesce(jsonb_agg(case when e->>'cle' = p_cle
                        then (e || p_engagement) || jsonb_build_object('cle',p_cle,'le',e->'le','revise_le',now(),'revision',coalesce((e->>'revision')::int,0)+1)
                        else e end order by ord), '[]'::jsonb)
                 from jsonb_array_elements(engagements) with ordinality t(e,ord)),
             version=version+1, maj_le=now(), maj_par=session_user where membre_id=p_membre and fiche_id=p_fiche;
    end if;
    return v_res || jsonb_build_object('ecrit', true, 'revision', not v_nouveau);
  end if;
  return v_res || jsonb_build_object('ecrit', false);   -- doublon, obsolete, conflit, refuse : aucune écriture
end $function$;

-- ===== P4 — lot 2e : réservation du préfixe « _ » à la valeur exacte `_compte` (empreinte `contraintes` propre ; PAS dans le lot 2d, amendement A-2)
-- Effet sur les données actuelles : aucun (3 tours `_compte`, 3 tours NULL, aucune autre valeur commençant par « _ » : relevé 28/11).
alter table public.nils_orch_tours add constraint nils_orch_tours_fiche_reservee_chk
  check (fiche_id is null or fiche_id = '_compte' or left(fiche_id,1) <> '_');
