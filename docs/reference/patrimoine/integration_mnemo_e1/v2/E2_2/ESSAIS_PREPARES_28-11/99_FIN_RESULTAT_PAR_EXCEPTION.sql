-- FIN D'ESSAI « résultat par exception » — pour une exécution par le connecteur SQL (qui ne renvoie que le dernier résultat).
-- Remplace UNIQUEMENT les dernières instructions `select * from res ...; rollback;` des essais 2b, 2d, 2d-bis et C5-T3 ; aucune instruction testée n'est modifiée.
-- La transaction ouverte par `begin;` n'est jamais validée : l'exception l'interrompt, la connexion la défait (aucun COMMIT). Le message d'erreur contient le résultat.
-- Exécution en psql : garder `select ...; rollback;` d'origine, ce bloc est inutile.
do $fin$
begin
  raise exception 'RESULTAT_ESSAI %', jsonb_build_object(
    'avant_cmp', (select to_jsonb(a) from avant_cmp a),
    'res', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from res r),
    'echecs', (select count(*) from res r where r.ok is false))::text;
end $fin$;
-- À SOUMETTRE À SECURITY avec les essais : forme d'exécution (variante « connecteur »), non ratifiée.
