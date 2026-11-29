-- CANDIDAT v0.2 (non appliqué en production) — ordinal (tour_id, op_idx) + identité complète compte / fiche / session / tour / opération
-- Prérequis candidat : nils_orch_tours.fiche_id (text, nullable), renseigné par la porte d'identité du conducteur à la réservation du tour
-- (la fiche active à CE tour : un changement de fiche active ultérieur ne réécrit pas la provenance des tours passés).
alter table public.nils_orch_tours add column if not exists fiche_id text;
create table if not exists public.nils_ordre_registre (
  membre_id text not null, fiche_id text not null, composant text not null, objet_cle text not null,
  dernier_tour_id bigint, dernier_op int, dernier_hash text, oubli_tour_id bigint, oubli_op int,
  maj_le timestamptz not null default clock_timestamp(),
  primary key (membre_id, fiche_id, composant, objet_cle));
create table if not exists public.nils_ordre_evenements (
  event_id text primary key, membre_id text not null, fiche_id text not null, composant text not null, objet_cle text not null,
  tour_id bigint not null, op_idx int not null, nature text not null, contenu_hash text, resultat text not null, motif text,
  cree_le timestamptz not null default clock_timestamp());
create index if not exists nils_ordre_evenements_tour_objet on public.nils_ordre_evenements (membre_id, fiche_id, composant, objet_cle, tour_id);
create table if not exists public.nils_comptes_supprimes (membre_id text primary key, supprime_le timestamptz not null default clock_timestamp());

create or replace function public.nils_ordre_appliquer(
  p_membre text, p_fiche text, p_composant text, p_objet text, p_session text,
  p_tour_id bigint, p_op_idx int, p_nature text, p_contenu_hash text)
returns jsonb language plpgsql set search_path = '' as $f$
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
  if v_t.fiche_id is null or v_t.fiche_id is distinct from p_fiche then   -- provenance : la fiche du tour source, pas la fiche active du moment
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
  -- op_idx instable au rejeu : même tour, même objet, même contenu à un autre rang = même écriture
  select * into v_old from public.nils_ordre_evenements where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet and tour_id=p_tour_id and contenu_hash is not distinct from p_contenu_hash and nature=p_nature limit 1;
  if found then
    return jsonb_build_object('resultat','doublon','motif','op_idx_different_meme_contenu','precedent',v_old.resultat,'enregistre',v_old.resultat='applique'); end if;
  if v_r.oubli_tour_id is not null and (p_tour_id, p_op_idx) <= (v_r.oubli_tour_id, coalesce(v_r.oubli_op,0)) then
    v_res := 'obsolete'; v_motif := 'anterieur_a_un_oubli';
  elsif v_r.dernier_tour_id is not null and (p_tour_id, p_op_idx) < (v_r.dernier_tour_id, coalesce(v_r.dernier_op,0)) then
    v_res := 'obsolete'; v_motif := 'anterieur_a_une_ecriture_plus_recente';
  else
    v_res := 'applique';
    if p_nature = 'oubli' then
      update public.nils_ordre_registre set oubli_tour_id=p_tour_id, oubli_op=p_op_idx, dernier_tour_id=p_tour_id, dernier_op=p_op_idx, dernier_hash=null, maj_le=clock_timestamp()
       where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet;
    else
      update public.nils_ordre_registre set dernier_tour_id=p_tour_id, dernier_op=p_op_idx, dernier_hash=p_contenu_hash, oubli_tour_id=null, oubli_op=null, maj_le=clock_timestamp()
       where membre_id=p_membre and fiche_id=p_fiche and composant=p_composant and objet_cle=p_objet;
    end if;
  end if;
  insert into public.nils_ordre_evenements (event_id, membre_id, fiche_id, composant, objet_cle, tour_id, op_idx, nature, contenu_hash, resultat, motif)
  values (v_ev, p_membre, p_fiche, p_composant, p_objet, p_tour_id, p_op_idx, p_nature, p_contenu_hash, v_res, v_motif);
  return jsonb_build_object('resultat',v_res,'motif',v_motif,'event_id',v_ev,'enregistre',v_res='applique');
end $f$;

-- Contrôle de cohérence après restauration : aucun ordinal enregistré ne doit dépasser la séquence des tours
create or replace function public.nils_ordre_controle_sequence() returns jsonb language sql set search_path = '' as $$
  select jsonb_build_object('ok', coalesce(m.max_ord,0) <= coalesce(s.dernier,0), 'max_ordinal_enregistre', m.max_ord, 'sequence_dernier', s.dernier)
  from (select max(dernier_tour_id) max_ord from public.nils_ordre_registre) m,
       (select coalesce(max(id),0) greatest_tour, (select last_value from public.nils_orch_tours_id_seq) dernier from public.nils_orch_tours) s $$;

-- Suppression de compte : purge du registre et des événements, conservation de la seule marque de suppression
create or replace function public.nils_ordre_purger_compte(p_membre text) returns jsonb language plpgsql set search_path = '' as $$
declare a int; b int;
begin
  insert into public.nils_comptes_supprimes(membre_id) values (p_membre) on conflict do nothing;
  delete from public.nils_ordre_registre where membre_id = p_membre; get diagnostics a = row_count;
  delete from public.nils_ordre_evenements where membre_id = p_membre; get diagnostics b = row_count;
  return jsonb_build_object('registre_purge', a, 'evenements_purges', b);
end $$;
