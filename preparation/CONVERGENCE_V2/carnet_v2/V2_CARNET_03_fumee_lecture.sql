-- V2_CARNET_03 : fumee en lecture du carnet synthetique V2 apres application -- EOS Recette UNIQUEMENT -- PROPOSITION, NON EXECUTEE
-- Auteur : DEVOS, 03/12/2026. Lance par Kris dans l'editeur SQL, en tant que postgres (les roles NILS ne voient aucune ligne : RLS sans politique pour eux).
-- Une seule instruction SELECT : aucune ecriture. Elle ne rend ni jeton ni contenu de carnet, seulement des comptes et des booleens.
-- Elle verifie les conditions de la fonction carnet_lire_pour_tour sur les lignes ; elle ne l'appelle pas (EXECUTE reserve a ses roles). La fonction n'est prouvee que par le premier tour de l'appelant, non prevu a ce jour sur V2 (jetons generes a l'installation, voir V2_CARNET_01).
with s(session_id, membre_id, tour_id, nb_lignes_fiche) as (
 values ('s-e1-v2-a-f1', 'SYNTH-V2-A', 9200010::bigint, 3), ('s-e1-v2-a-f2', 'SYNTH-V2-A', 9200012::bigint, 1), ('s-e1-v2-b-f1', 'SYNTH-V2-B', 9200023::bigint, 2)
),
global(controle, attendu, obtenu) as (
 select 'marqueur_recette', '1', (select count(*) from (select 1 from public.nils_environnement_recette limit 1) m)::text
 union all select 'role_courant', 'postgres', current_user::text
 union all select 'carnets_v2', '5', (select count(*) from public.carnet_joueur where membre_id like 'SYNTH-V2%')::text
 union all select 'sessions_v2', '3', (select count(*) from public.nils_orch_etat where membre_id like 'SYNTH-V2%' or session_id like 's-e1-v2-%')::text
 union all select 'tours_v2', '10', (select count(*) from public.nils_orch_tours where membre_id like 'SYNTH-V2%' or session_id like 's-e1-v2-%')::text
 union all select 'oublis_cles_registre_journal_v2', '0', ((select count(*) from public.carnet_oublis where membre_id like 'SYNTH-V2%') + (select count(*) from public.carnet_engagement_cles where membre_id like 'SYNTH-V2%') + (select count(*) from public.nils_ordre_registre where membre_id like 'SYNTH-V2%') + (select count(*) from public.carnet_journal where membre_id like 'SYNTH-V2%'))::text
),
parsession(controle, attendu, obtenu) as (
 select 'reservation ' || s.session_id, 'true',
  exists (select 1 from public.nils_orch_etat e join public.nils_orch_tours t on t.id = e.tour_en_cours and t.session_id = e.session_id and t.jeton = e.jeton_tour and t.membre_id = e.membre_id and t.statut = 'en_cours'
          where e.session_id = s.session_id and e.membre_id = s.membre_id and e.tour_en_cours = s.tour_id)::text from s
 union all
 select 'bail_ouvert_et_borne ' || s.session_id, 'true',
  exists (select 1 from public.nils_orch_etat e where e.session_id = s.session_id and e.bail_jusqua > clock_timestamp() and e.bail_jusqua <= clock_timestamp() + interval '14 days')::text from s
 union all
 select 'lignes_fiche ' || s.session_id, s.nb_lignes_fiche::text,
  coalesce((select jsonb_array_length(c.lignes)::text from public.nils_orch_tours t join public.carnet_joueur c on c.membre_id = t.membre_id and c.fiche_id = t.fiche_id where t.id = s.tour_id and t.session_id = s.session_id and t.membre_id = s.membre_id), 'absente') from s
)
select controle, attendu, obtenu, (attendu = obtenu) as conforme from (select * from global union all select * from parsession) r order by controle;
