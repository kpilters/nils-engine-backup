-- LOT 2b (C-6 / N-1) — nils_ordre_ligne_oubli : plus aucune modification de la frontière sur échec ou requête obsolète.
-- NON APPLIQUÉ. Propriétaire, ACL, SECURITY DEFINER, search_path '' inchangés (CREATE OR REPLACE les conserve).
-- Seul changement : suppression de l'UPDATE final qui remettait oubli_tour_id/oubli_op à NULL sur tout résultat autre que 'inscrite'.
-- Toute remise à zéro volontaire d'une frontière devra être une opération distincte et journalisée (R2-13) : NON construite ici.
create or replace function public.nils_ordre_ligne_oubli(p_membre text, p_fiche text, p_empreinte text, p_tour_id bigint)
 returns text
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare r jsonb; ok boolean := false; v_session text;
begin
  if p_empreinte is null or p_empreinte !~ '^[0-9a-f]{64}$' then return 'absente'; end if;
  select session_id into v_session from public.nils_orch_tours where id = p_tour_id and membre_id = p_membre and fiche_id = p_fiche;
  if found then
    select exists (select 1 from public.nils_tour_qualification q
                    where q.tour_id = p_tour_id and q.empreinte = p_empreinte and q.membre_id = p_membre and q.qualification = 'demande_oubli') into ok;
  end if;
  if ok then
    r := public.nils_ordre_appliquer(p_membre, p_fiche, 'mnemo', 'ligne:'||p_empreinte, v_session, p_tour_id, 0, 'oubli', null);
    if r->>'resultat' in ('applique','doublon') then return 'inscrite'; end if;
  end if;
  return 'absente';   -- aucune écriture : la frontière existante est préservée
end $function$;
