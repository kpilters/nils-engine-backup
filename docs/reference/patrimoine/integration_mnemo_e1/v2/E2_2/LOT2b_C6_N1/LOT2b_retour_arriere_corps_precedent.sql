-- Retour arrière 2b : corps exact relevé le 27/11/2026 (avec l'UPDATE final).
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
  update public.nils_ordre_registre set oubli_tour_id = null, oubli_op = null, maj_le = clock_timestamp() where membre_id=p_membre and fiche_id=p_fiche and composant='mnemo' and objet_cle='ligne:'||p_empreinte;
  return 'absente';
end $function$;
