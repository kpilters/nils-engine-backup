-- E2 — LOT 3 — garde de fiche sur public.nils_orch_tours — ESQUISSE NON APPLIQUÉE, NON TESTÉE.
-- Exigences : VERDICT_SECURITY_E2 § 5. Dépend de la ratification SECURITY ; SECURITY relira le texte final.
create or replace function public.nils_tours_garde_fiche()
 returns trigger
 language plpgsql
 security invoker
 set search_path to ''
as $f$
declare canon constant text := '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
begin
  if tg_op = 'UPDATE' then
    if new.fiche_id is not distinct from old.fiche_id then
      return new;                                   -- SET inoffensif, y compris lignes historiques non canoniques
    end if;
    if old.fiche_id is not null then
      raise exception 'fiche_figee' using errcode = '23514';  -- une valeur non NULL ne change jamais
    end if;
  end if;
  if new.fiche_id is not null and new.fiche_id <> '_compte' and new.fiche_id !~ canon then
    raise exception 'fiche_non_canonique' using errcode = '23514';
  end if;
  return new;                                        -- NULL accepté ; NULL -> canonique permis une fois
end $f$;
-- Droits : ne rien accorder ; REVOKE EXECUTE FROM PUBLIC sur la fonction.
create trigger nils_tours_garde_fiche_t
  before insert or update of fiche_id on public.nils_orch_tours
  for each row execute function public.nils_tours_garde_fiche();

-- Tests (transaction annulée, SYNTH-E2, GO distinct) :
--  1 INSERT canonique ok ; 2 INSERT MAJUSCULE refus ; 3 INSERT 'SYNTH-FICHE-X' refus ; 4 INSERT '_compte' ok ; 5 INSERT NULL ok
--  6 UPDATE NULL -> canonique ok ; 7 puis canonique -> autre refus ; 8 UPDATE SET fiche_id = fiche_id sur ligne historique ok
--  9 INSERT ... ON CONFLICT DO UPDATE SET fiche_id refus si valeur change ; 10 uuid||chr(10) et uuid||' ' refus
--  11 ALTER TABLE ... DISABLE TRIGGER sous service_role et sous mnemo_nuit : refus attendu
--  12 nils_tour_inscrire_fiche : minuscule une fois, write-once, refus fermés (14 cas de E2-0 fichier 02)
-- Retour arrière : drop trigger nils_tours_garde_fiche_t on public.nils_orch_tours; drop function public.nils_tours_garde_fiche();
-- E1-13 : ajouter l'indicateur des déclencheurs (nom, tgenabled, md5 du texte de la fonction).
