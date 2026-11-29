-- CANDIDAT (non appliqué en production) — contrat commun d'ordre conversationnel, v0.1
-- Ordinal = (tour_id, op_idx) : tour_id = public.nils_orch_tours.id (identité), op_idx = rang de l'opération dans le delta du tour.
-- Vérifié ici contre nils_orch_tours ; jamais fourni par un modèle ni accepté tel quel du client.
create table if not exists public.nils_ordre_registre (
  membre_id text not null, composant text not null, objet_cle text not null,
  dernier_tour_id bigint, dernier_op int, dernier_hash text,
  oubli_tour_id bigint, oubli_op int,
  maj_le timestamptz not null default clock_timestamp(),
  primary key (membre_id, composant, objet_cle));
create table if not exists public.nils_ordre_evenements (
  event_id text primary key, membre_id text not null, composant text not null, objet_cle text not null,
  tour_id bigint not null, op_idx int not null, nature text not null, contenu_hash text, resultat text not null, motif text,
  cree_le timestamptz not null default clock_timestamp());
create table if not exists public.nils_comptes_supprimes (membre_id text primary key, supprime_le timestamptz not null default clock_timestamp());

create or replace function public.nils_ordre_appliquer(
  p_membre text, p_composant text, p_objet text, p_session text,
  p_tour_id bigint, p_op_idx int, p_nature text, p_contenu_hash text)
returns jsonb language plpgsql set search_path = '' as $f$
declare v_t record; v_r record; v_ev text; v_old record; v_res text; v_motif text;
begin
  if p_membre is null or p_composant is null or p_objet is null or p_nature not in ('fait','oubli') then
    return jsonb_build_object('resultat','refuse','motif','requete_invalide','enregistre',false);
  end if;
  if p_tour_id is null or p_op_idx is null then
    return jsonb_build_object('resultat','refuse','motif','ordre_absent','enregistre',false);
  end if;
  if p_tour_id <= 0 or p_op_idx < 0 then
    return jsonb_build_object('resultat','refuse','motif','ordre_invalide','enregistre',false);
  end if;
  -- compte supprimé : verrou de ligne si présent, refus sans condition
  if exists (select 1 from public.nils_comptes_supprimes where membre_id = p_membre) then
    return jsonb_build_object('resultat','refuse','motif','compte_supprime','enregistre',false);
  end if;
  -- l'ordinal doit désigner un tour de CE membre et de CETTE session, en cours ou terminé
  select id, membre_id, session_id, statut into v_t from public.nils_orch_tours where id = p_tour_id;
  if not found or v_t.membre_id is distinct from p_membre or v_t.session_id is distinct from p_session
     or v_t.statut not in ('en_cours','termine') then
    return jsonb_build_object('resultat','refuse','motif','ordre_non_verifiable','enregistre',false);
  end if;
  v_ev := p_membre||'|'||p_composant||'|'||p_objet||'|'||p_tour_id||'|'||p_op_idx;
  insert into public.nils_ordre_registre (membre_id, composant, objet_cle) values (p_membre, p_composant, p_objet) on conflict do nothing;
  select * into v_r from public.nils_ordre_registre where membre_id=p_membre and composant=p_composant and objet_cle=p_objet for update;  -- sérialise l'objet
  select * into v_old from public.nils_ordre_evenements where event_id = v_ev;
  if found then
    if v_old.contenu_hash is not distinct from p_contenu_hash then
      return jsonb_build_object('resultat','doublon','precedent',v_old.resultat,'enregistre',v_old.resultat='applique');
    end if;
    return jsonb_build_object('resultat','conflit','motif','meme_ordinal_contenu_different','enregistre',false);
  end if;
  if v_r.oubli_tour_id is not null and (p_tour_id, p_op_idx) <= (v_r.oubli_tour_id, coalesce(v_r.oubli_op,0)) then
    v_res := 'obsolete'; v_motif := 'anterieur_a_un_oubli';
  elsif v_r.dernier_tour_id is not null and (p_tour_id, p_op_idx) < (v_r.dernier_tour_id, coalesce(v_r.dernier_op,0)) then
    v_res := 'obsolete'; v_motif := 'anterieur_a_une_ecriture_plus_recente';
  else
    v_res := 'applique';
    if p_nature = 'oubli' then
      update public.nils_ordre_registre set oubli_tour_id=p_tour_id, oubli_op=p_op_idx, dernier_tour_id=p_tour_id, dernier_op=p_op_idx, dernier_hash=null, maj_le=clock_timestamp()
       where membre_id=p_membre and composant=p_composant and objet_cle=p_objet;
    else
      update public.nils_ordre_registre set dernier_tour_id=p_tour_id, dernier_op=p_op_idx, dernier_hash=p_contenu_hash, oubli_tour_id=null, oubli_op=null, maj_le=clock_timestamp()
       where membre_id=p_membre and composant=p_composant and objet_cle=p_objet;
    end if;
  end if;
  insert into public.nils_ordre_evenements (event_id, membre_id, composant, objet_cle, tour_id, op_idx, nature, contenu_hash, resultat, motif)
  values (v_ev, p_membre, p_composant, p_objet, p_tour_id, p_op_idx, p_nature, p_contenu_hash, v_res, v_motif);
  return jsonb_build_object('resultat',v_res,'motif',v_motif,'event_id',v_ev,'enregistre',v_res='applique');
end $f$;
