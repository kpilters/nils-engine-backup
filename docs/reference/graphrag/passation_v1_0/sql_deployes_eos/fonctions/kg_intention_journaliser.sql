-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=a594e4307fa1ed00cc1eaebdee77e726
CREATE OR REPLACE FUNCTION public.kg_intention_journaliser(p_obs_id bigint, p_rejoue boolean DEFAULT false)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare o record; v_prec text; v_q boolean := false; v_x boolean := false; r jsonb;
begin
  select id, cree_le, session_id, membre_id, message, qualif_jev into o from public.nils_comprehension_obs where id = p_obs_id;
  if o.id is null or o.qualif_jev is null or jsonb_typeof(o.qualif_jev) <> 'object' or o.qualif_jev ? 'erreur' then return; end if;
  select j.intention into v_prec from public.kg_intention_journal j
   where j.session_id = o.session_id and j.obs_id < o.id order by j.obs_id desc limit 1;
  if not p_rejoue then
    select e.question_posee is not null, coalesce(cardinality(e.exercice_offert), 0) > 0 into v_q, v_x
      from public.nils_orch_etat e where e.session_id = o.session_id;
  end if;
  r := public.kg_intention(o.qualif_jev, o.message, v_prec, coalesce(v_q, false), coalesce(v_x, false));
  insert into public.kg_intention_journal(obs_id, message_le, session_id, membre_id, intention, regle, version_regle, graphe_interviendrait, emotion, signaux, rejoue)
  values (o.id, o.cree_le, o.session_id, o.membre_id, r->>'intention', r->>'regle', 'v2.1', (r->>'graphe_interviendrait')::boolean, r->>'emotion', r->'signaux', p_rejoue)
  on conflict (obs_id) do update set intention = excluded.intention, regle = excluded.regle, version_regle = excluded.version_regle,
    graphe_interviendrait = excluded.graphe_interviendrait, emotion = excluded.emotion, signaux = excluded.signaux, cree_le = now();
exception when others then
  return;
end $function$
;
