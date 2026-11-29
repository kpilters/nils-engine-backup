-- NON EXECUTE. A lancer au lancement du banc seulement. Ne retourne que des booleens ; la valeur du jeton n'est jamais affichee.
begin;
do $$
declare r jsonb; j text; ok boolean;
begin
  r := public._nils_tour_attribuer('s-e1-sonde-jeton', 9199001, 60);
  j := r->>'jeton';
  ok := j ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
        and j !~ '^e1e10000-0000-4000-8000-0000000000';
  raise exception 'SONDE_JETON v4_et_hors_constantes=%', ok;  -- annule la transaction, seul le booleen sort
end $$;
rollback;
-- Verifier ensuite par lecture que s-e1-sonde-jeton et 9199001 n'existent pas.
