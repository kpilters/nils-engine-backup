-- ============================================================================
-- NILS E2-0 / Livrable 2 — Correction de la frontière d'écriture de la fiche
-- STATUT : PROJET, NON APPLIQUÉ, NON EXÉCUTÉ. À soumettre à SECURITY.
-- Base visée (si ratifié un jour) : EOS Recette. Aucune exécution sans GO distinct.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- A. Écrivain unique : nils_tour_inscrire_fiche (remplace la version actuelle)
--    Propriétaire et droits inchangés (postgres et service_role). search_path vide.
--    Ajouts : mise en minuscules, validation de forme, motifs fermés.
--    Pas de suppression d'espaces, pas de correction : une valeur hors contrat est refusée.
-- ---------------------------------------------------------------------------
create or replace function public.nils_tour_inscrire_fiche(p_session text, p_tour_id bigint, p_membre text, p_fiche text)
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
declare n int; v text;
begin
  if p_fiche is null then
    return jsonb_build_object('resultat','refuse','motif','fiche_absente');
  end if;
  v := lower(p_fiche);
  if v = '' then
    return jsonb_build_object('resultat','refuse','motif','fiche_vide');
  end if;
  if v <> '_compte'
     and v !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return jsonb_build_object('resultat','refuse','motif','fiche_non_canonique');
  end if;

  -- [APPARTENANCE] NON ACTIVÉ. Source de vérité dans l'autre base (FanZone) :
  -- la valeur doit venir du sceau d'identité (fonction _nils_fiche_active_compte),
  -- jamais du modèle ni du message. Décision à prendre avec Fanzone (livrable 1, § 4 C).
  -- Un contrôle SQL n'est possible qu'avec une table de rattachements répliquée
  -- ou une valeur signée ; aucune des deux n'existe aujourd'hui.

  update public.nils_orch_tours
     set fiche_id = v
   where id = p_tour_id
     and session_id = p_session
     and membre_id = p_membre
     and fiche_id is null
     and statut in ('en_cours');
  get diagnostics n = row_count;
  return jsonb_build_object('resultat', case when n=1 then 'inscrite' else 'sans_effet' end, 'tour_id', p_tour_id);
end $function$;

-- ---------------------------------------------------------------------------
-- B. Défense en profondeur (option 1) : contrainte CHECK NOT VALID
--    ATTENTION : une contrainte NOT VALID est tout de même évaluée à chaque
--    nouvelle version de ligne (INSERT et UPDATE), pas seulement quand fiche_id
--    change. Les 40 lignes historiques non canoniques (39 libellés d'essai et
--    1 UUID en majuscules) feraient donc échouer toute mise à jour ultérieure de
--    ces lignes (changement de statut, fin de tour, purge par mise à jour...).
--    À qualifier en transaction annulée sous GO distinct avant toute décision.
-- ---------------------------------------------------------------------------
-- alter table public.nils_orch_tours
--   add constraint nils_orch_tours_fiche_canonique
--   check (fiche_id is null or fiche_id = '_compte'
--          or fiche_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') not valid;

-- ---------------------------------------------------------------------------
-- B bis. Défense en profondeur (option 2, à privilégier) : déclencheur ciblé
--    Ne se déclenche que si fiche_id change (UPDATE OF fiche_id) ou à l'insertion
--    avec fiche_id renseigné. Les lignes historiques ne sont pas touchées.
-- ---------------------------------------------------------------------------
-- create or replace function public.nils_tours_garde_fiche() returns trigger
--  language plpgsql set search_path to '' as $$
-- begin
--   if new.fiche_id is not null and new.fiche_id <> '_compte'
--      and new.fiche_id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
--     raise exception 'fiche_non_canonique';
--   end if;
--   return new;
-- end $$;
-- create trigger nils_tours_garde_fiche_t
--   before insert or update of fiche_id on public.nils_orch_tours
--   for each row execute function public.nils_tours_garde_fiche();
-- (Les fixtures E1 de recette portent déjà des libellés ; un rejeu d'insertion
--  avec un libellé non canonique serait refusé : à traiter dans le plan de nettoyage.)

-- ---------------------------------------------------------------------------
-- C. Retour arrière (A) : version actuelle, copie exacte du corps relevé le 27/11/2026
-- ---------------------------------------------------------------------------
-- create or replace function public.nils_tour_inscrire_fiche(p_session text, p_tour_id bigint, p_membre text, p_fiche text)
--  returns jsonb language plpgsql set search_path to ''
-- as $function$
-- declare n int;
-- begin
--   if p_fiche is null then return jsonb_build_object('resultat','refuse','motif','fiche_absente'); end if;
--   update public.nils_orch_tours set fiche_id = p_fiche where id = p_tour_id and session_id = p_session and membre_id = p_membre and fiche_id is null and statut in ('en_cours');
--   get diagnostics n = row_count;
--   return jsonb_build_object('resultat', case when n=1 then 'inscrite' else 'sans_effet' end, 'tour_id', p_tour_id);
-- end $function$;
-- (B et B bis : drop constraint / drop trigger et fonction.)

-- ---------------------------------------------------------------------------
-- D. Qualification hors modèle (transaction annulée, sous GO distinct, sur fixtures
--    SYNTH-E2-* créées pour l'occasion ; jamais sur les tours E1 gelés).
--    Attendu pour chaque cas : motif fermé, 0 ligne modifiée, sauf cas 1 et 2.
--    1. UUID minuscule valide, tour en cours du bon membre      -> inscrite, fiche_id = valeur
--    2. UUID en MAJUSCULES valide                               -> inscrite, fiche_id en minuscules
--    3. '_compte'                                               -> inscrite
--    4. NULL                                                    -> refuse / fiche_absente
--    5. chaîne vide ''                                          -> refuse / fiche_vide
--    6. libellé libre 'FICHE-X'                                 -> refuse / fiche_non_canonique
--    7. UUID avec espace avant ou après                         -> refuse / fiche_non_canonique
--    8. UUID mal formé (longueur, tirets)                       -> refuse / fiche_non_canonique
--    9. '<uuid>_compte'                                         -> refuse / fiche_non_canonique
--   10. tour déjà doté d'une fiche (tentative de changement)    -> sans_effet, fiche inchangée
--   11. membre ou session différents du tour                    -> sans_effet
--   12. tour terminé ou périmé                                  -> sans_effet
--   13. lecture après cas 2 sous le vrai login mnemo_lecture    -> ok, fiche lue en minuscules
--   14. lecture après insertion directe d'une fiche en MAJUSCULES (fixture) -> refus fermé
--       (la lecture reste stricte : le refus fermé d'E1-12 est conservé)
--   Contrôles avant/après : E1-13 v2 (référence SYNTH-E1 gelée) tous egal_* vrais ;
--   comptes SYNTH-E2-* avec une référence d'empreintes distincte.
-- ---------------------------------------------------------------------------
