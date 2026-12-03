-- pg_get_functiondef EOS prod 03/12/2026 · md5(def)=92e44c89cf670c937c90b1f185a0fe14
CREATE OR REPLACE FUNCTION public.kg_intention(p_qualif jsonb, p_message text, p_intention_precedente text DEFAULT NULL::text, p_question_en_attente boolean DEFAULT false, p_exercice_offert boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
declare
  v_porte text := p_qualif->'porte'->>'v';
  v_int   text := p_qualif->'intention'->>'v';
  v_fil   text := p_qualif->'fil'->>'v';
  v_parc  text := p_qualif->'parcours'->>'v';
  v_emo   text := p_qualif->'emotion'->>'v';
  v_dom   text := p_qualif->>'domaine';
  v_ress  boolean := coalesce((p_qualif->'ressenti_seul'->>'v')::boolean, false);
  v_chgt  boolean := coalesce((p_qualif->'change_de_sujet'->>'v')::boolean, false);
  v_msg   text := lower(coalesce(p_message, ''));
  v_jeu   boolean;
  v_recit boolean;
  v_aide  boolean;
  v_exo   boolean;
  v_oui   boolean;
  v_susp  boolean := false;
  v_intention text; v_regle text;
begin
  v_jeu   := coalesce(v_parc in ('conseil_jeu','debrief_partie'), false) or (v_parc is null and coalesce(v_dom = 'agent', false));
  v_recit := coalesce(v_porte in ('decharger','debrief','raconter_trou','partager'), false);
  v_aide  := v_msg ~ '\?' or v_msg ~ '\y(comment|pourquoi|aide|aider|aidez|aides|conseil|conseils|astuce|astuces|solution|solutions)\y'
             or v_msg ~ '(tu peux|peux-tu|peux tu|tu pourrais|pourrais-tu|une id[ée]e|des id[ée]es|que faire|quoi faire|qu''est-ce que|qu’est-ce que|je fais quoi|je dois faire quoi)';
  v_exo   := v_msg ~ '\y(exercice|exercices|drill|drills)\y';
  v_oui   := v_msg ~ '^\s*(oui|ouais|ok|okay|d''accord|d’accord|vas-y|vas y|go|volontiers|je veux bien|avec plaisir|carr[ée]ment|allez|pourquoi pas|ça marche|ca marche)\y';

  if p_exercice_offert and v_oui then
    v_intention := 'sentrainer'; v_regle := '0bis';
  elsif coalesce(v_fil = 'reponse', false) and not v_chgt and coalesce(v_int, '') <> 'refus_cloture'
        and p_intention_precedente in ('comprendre','sentrainer','raconter') then
    v_intention := p_intention_precedente; v_regle := '0';
  else
    v_susp := (p_question_en_attente or p_exercice_offert);
    if coalesce(v_parc = 'chiffres', false) or coalesce(v_porte in ('analyser','lire_carte'), false)
       or (coalesce(v_int = 'demande_chiffres', false) and not v_recit) then
      v_intention := 'chiffres'; v_regle := '1';
    elsif coalesce(v_int = 'objectif', false) or coalesce(v_parc in ('objectif','calendrier'), false) then
      v_intention := 'autre'; v_regle := '2';
    elsif not v_jeu or coalesce(v_fil = 'cloture', false) or coalesce(v_int = 'refus_cloture', false) then
      v_intention := 'autre'; v_regle := '6';
    elsif v_aide then
      v_intention := case when v_exo then 'sentrainer' else 'comprendre' end; v_regle := '3';
    elsif v_recit or coalesce(v_int = 'raconte', false) or v_ress then
      v_intention := 'raconter'; v_regle := '4';
    elsif coalesce(v_porte in ('corriger','plan'), false) then
      v_intention := case when v_exo then 'sentrainer' else 'comprendre' end; v_regle := '5';
    else
      v_intention := 'autre'; v_regle := '6';
    end if;
  end if;

  return jsonb_build_object(
    'intention', v_intention, 'regle', v_regle, 'emotion', v_emo,
    'graphe_interviendrait', v_intention in ('comprendre','sentrainer'),
    'signaux', jsonb_strip_nulls(jsonb_build_object(
      'porte', v_porte, 'intention_jev', v_int, 'fil', v_fil, 'parcours', v_parc, 'domaine', v_dom,
      'secteur', p_qualif->>'secteur', 'ressenti_seul', v_ress, 'change_de_sujet', v_chgt,
      'demande_explicite', v_aide, 'mot_exercice', v_exo,
      'question_en_attente', p_question_en_attente, 'exercice_offert', p_exercice_offert,
      'diagnostic_suspendu', v_susp,
      'signal_incertain', (p_qualif->'porte'->>'retenu') = 'false' or (p_qualif->'intention'->>'retenu') = 'false',
      'version_jev', p_qualif->>'version')));
end $function$
;
