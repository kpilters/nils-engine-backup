-- ============================================================================
-- NILS E2-1 / Lot 2 — Exclusion de lecture des oublis en attente (ESQUISSE)
-- STATUT : ESQUISSE NON APPLIQUÉE, NON TESTÉE. Dépend de la ratification SECURITY (option 1) et du lot 1.
-- Le corps actuel de carnet_lire_pour_tour doit être RELU et diffé avant toute version finale.
-- ============================================================================
-- A. Aide : empreintes d'oubli en attente pour (compte, carnet). Lecture seule.
--    carnet = '_compte' : toutes les demandes du compte ; sinon : celles dont le tour a cette fiche.
create or replace function public.nils_oubli_en_attente(p_membre text, p_carnet text)
 returns table(empreinte text)
 language sql stable security definer set search_path to ''
as $f$
  select distinct q.empreinte
    from public.nils_tour_qualification q
    join public.nils_orch_tours t on t.id = q.tour_id
   where q.qualification = 'demande_oubli'
     and q.membre_id = p_membre and t.membre_id = p_membre
     and (p_carnet = '_compte' or t.fiche_id = p_carnet)
     and not exists (            -- levée par une re-déclaration postérieure
           select 1
             from public.nils_tour_qualification q2
             join public.nils_orch_tours t2 on t2.id = q2.tour_id
            where q2.qualification = 'declaration'
              and q2.membre_id = p_membre and q2.empreinte = q.empreinte
              and t2.cree_le > t.cree_le);
$f$;
-- Droits : EXECUTE uniquement pour le propriétaire de la lecture ; REVOKE FROM PUBLIC. Propriétaire à fixer par SECURITY.

-- B. Branchement dans carnet_lire_pour_tour (diff à produire sur le corps réel) :
--    lignes     : exclure où nils_empreinte_ligne(ligne) in (select empreinte from nils_oubli_en_attente(M, carnet))
--    engagements: exclure où encode(sha256(convert_to('engagement:'||cle,'UTF8')),'hex') in (même ensemble)
--    blocs stockés (chat/complet) : écarter ou recalculer si une ligne exclue y figure (à vérifier sur le corps réel).
--    Refus fermé conservé : fiche non canonique => rien.

-- C. Tests (transaction annulée, GO distinct)
--  L2-1 oubli qualifié, nouvelle session : ligne absente de la lecture, base inchangée
--  L2-2 autre fiche du compte : lecture complète (sauf cible _compte) ; autre joueur : complète
--  L2-3 après exécution de l'oubli : aucune exclusion résiduelle, aucune erreur
--  L2-4 re-déclaration postérieure : ligne de nouveau lisible ; tour antérieur à la demande : toujours exclu
--  L2-5 engagement visé : absent de la lecture, ligne portée visée aussi
--  L2-6 aucune qualification : lecture identique à l'actuelle (comparaison octet à octet, 14 cas E1)
--  L2-7 coût : EXPLAIN, requête indexée par (tour_id, empreinte) ; pas de balayage de table
--  L2-8 E1-13 v2 avant/après

-- D. Retour arrière : restaurer le corps antérieur de carnet_lire_pour_tour (copie à joindre) ;
--    drop function public.nils_oubli_en_attente(text,text);
