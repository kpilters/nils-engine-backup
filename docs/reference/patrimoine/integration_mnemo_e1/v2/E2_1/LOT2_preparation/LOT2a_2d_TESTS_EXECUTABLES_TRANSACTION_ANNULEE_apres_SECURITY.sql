-- TESTS EXÉCUTABLES 2a et 2d — NON LANCÉS. À exécuter par psql (une seule session), sous postgres, après validation SECURITY et GO. Tout est annulé (rollback final).
-- Autonome : aucune fixture MEMORY requise. Compte de test SYNTH-E2-T, fiche e2f10000-0000-4000-8000-00000000000N (lettre « T » / « f » réservées aux essais annulés : à faire ratifier).
-- IDs explicites 9200001+ (hors plages exclues 41-88, 9000001-99, 9100001-99) : la séquence des tours N'EST PAS consommée (reste 88).
-- NB : syntaxe non vérifiée en base (aucun essai avant validation SECURITY). Avant : relever E1-13 v2 ; après le rollback : le relever à nouveau (identique).
begin;
create temp table res(phase text, test text, ok boolean, detail text) on commit drop;
insert into public.nils_orch_tours(id, session_id, membre_id, fiche_id, statut, message) values
 (9200001,'s-e2-t-f1','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Joue le dimanche'),
 (9200002,'s-e2-t-f1','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Aime le putting'),
 (9200003,'s-e2-t-f1','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Joue le dimanche encore'),
 (9200011,'s-e2-t-f1','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Oublie ceci'),
 (9200012,'s-e2-t-f1','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Declaration seule'),
 (9200013,'s-e2-t-x','SYNTH-E2-TX','e2f10000-0000-4000-8000-000000000002','termine','Compte supprime');
create temp table emp as select public.nils_empreinte_ligne('Joue le dimanche') e1, public.nils_empreinte_ligne('Aime le putting') e2, public.nils_empreinte_ligne('Oublie ceci') e3, public.nils_empreinte_ligne('Declaration seule') e4;

-- ===== 2a : scénarios N-1 (fonction jouée en phase AVANT = corps actuel, APRES = corps corrigé)
create function pg_temp.run_2a(p text) returns void language plpgsql as $f$
declare r text; f record; m text := 'SYNTH-E2-T'; fi text := 'e2f10000-0000-4000-8000-000000000001'; v_e1 text; v_e2 text;
begin
  select e1,e2 into v_e1,v_e2 from emp;
  delete from public.nils_ordre_registre where membre_id=m; delete from public.nils_ordre_evenements where membre_id=m; delete from public.nils_tour_qualification where membre_id=m;
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200003,v_e1,m,'demande_oubli','core'),(9200001,v_e1,m,'demande_oubli','core'),(9200002,v_e2,m,'demande_oubli','core');
  r := public.nils_ordre_ligne_oubli(m,fi,v_e1,9200003);                      -- pose la frontière au tour 9200003
  insert into res values (p,'2a-0 oubli normal','inscrite'=r, r);
  select * into f from public.nils_ordre_registre where membre_id=m and fiche_id=fi and objet_cle='ligne:'||v_e1;
  insert into res values (p,'2a-0b frontière posée', f.oubli_tour_id=9200003, coalesce(f.oubli_tour_id::text,'NULL'));
  r := public.nils_ordre_ligne_oubli(m,fi,v_e1,9200001);                      -- rejeu ANCIEN valide : obsolète
  select * into f from public.nils_ordre_registre where membre_id=m and fiche_id=fi and objet_cle='ligne:'||v_e1;
  insert into res values (p,'2a-1 N-1 rejeu ancien : frontière préservée', r='absente' and f.oubli_tour_id=9200003, r||' / frontière='||coalesce(f.oubli_tour_id::text,'NULL'));
  r := public.nils_ordre_ligne_oubli(m,fi,v_e1,9200002);                      -- aucune qualification pour (9200002, e1)
  select * into f from public.nils_ordre_registre where membre_id=m and fiche_id=fi and objet_cle='ligne:'||v_e1;
  insert into res values (p,'2a-2 sans qualification : frontière préservée', r='absente' and f.oubli_tour_id=9200003, r||' / frontière='||coalesce(f.oubli_tour_id::text,'NULL'));
  r := public.nils_ordre_ligne_oubli('AUTRE-MEMBRE',fi,v_e1,9200003);          -- mauvais membre
  select * into f from public.nils_ordre_registre where membre_id=m and fiche_id=fi and objet_cle='ligne:'||v_e1;
  insert into res values (p,'2a-3 autre membre : frontière préservée', r='absente' and f.oubli_tour_id=9200003, r);
  r := public.nils_ordre_ligne_oubli(m,fi,'xyz',9200003);                     -- empreinte invalide
  insert into res values (p,'2a-3b empreinte invalide', r='absente', r);
  r := public.nils_ordre_ligne_oubli(m,fi,v_e2,9200002);                      -- autre ligne, chemin normal
  select * into f from public.nils_ordre_registre where membre_id=m and fiche_id=fi and objet_cle='ligne:'||v_e2;
  insert into res values (p,'2a-4 chemin normal autre ligne', r='inscrite' and f.oubli_tour_id=9200002, r);
  r := public.nils_ordre_ligne_oubli(m,fi,v_e2,9200002);                      -- doublon : comportement inchangé
  insert into res values (p,'2a-5 doublon inchangé', r='inscrite', r);
end $f$;
select pg_temp.run_2a('avant (corps actuel)');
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
select pg_temp.run_2a('apres (corps corrigé)');

-- ===== 2d : protection de purge
create function public.nils_garde_purge_tour_oubli() returns trigger
 language plpgsql security definer set search_path to '' as $f$
begin
  if exists (select 1 from public.nils_tour_qualification q where q.tour_id = old.id and q.qualification = 'demande_oubli')
     and not exists (select 1 from public.nils_comptes_supprimes c where c.membre_id = old.membre_id) then
    raise exception 'tour_porteur_demande_oubli_non_supprimable' using errcode = 'P0001';
  end if;
  return old;
end $f$;
alter function public.nils_garde_purge_tour_oubli() owner to nils_ordre_proprietaire;
revoke all on function public.nils_garde_purge_tour_oubli() from public;
create trigger nils_garde_purge_tour_oubli before delete on public.nils_orch_tours
  for each row execute function public.nils_garde_purge_tour_oubli();
create function pg_temp.run_2d() returns void language plpgsql as $f$
declare v3 text; v4 text; ok boolean; m text := 'SYNTH-E2-T';
begin
  select emp.e3, emp.e4 into v3, v4 from emp;
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200011,v3,m,'demande_oubli','core'),(9200012,v4,m,'declaration','core'),(9200013,v3,'SYNTH-E2-TX','demande_oubli','core');
  insert into public.nils_comptes_supprimes(membre_id) values ('SYNTH-E2-TX');
  begin delete from public.nils_orch_tours where id=9200011; ok:=false; exception when others then ok := (sqlerrm='tour_porteur_demande_oubli_non_supprimable'); end;
  insert into res values ('2d','2d-1 tour porteur de demande_oubli non supprimable', ok and exists(select 1 from public.nils_tour_qualification where tour_id=9200011), coalesce(ok::text,''));
  begin delete from public.nils_orch_tours where id=9200012; ok:=true; exception when others then ok:=false; end;
  insert into res values ('2d','2d-2 tour sans demande_oubli supprimable, cascade intacte', ok and not exists(select 1 from public.nils_tour_qualification where tour_id=9200012), '');
  begin delete from public.nils_orch_tours where id=9200013; ok:=true; exception when others then ok:=false; end;
  insert into res values ('2d','2d-3 compte supprimé : purge autorisée', ok and not exists(select 1 from public.nils_tour_qualification where tour_id=9200013), '');
end $f$;
select pg_temp.run_2d();

-- ===== Résultat (attendu : phase « avant » : 2a-1 et 2a-2 FAUX (défaut N-1 démontré), tout le reste VRAI ; phase « apres » et 2d : tout VRAI)
select phase, test, ok, detail from res order by phase desc, test;
rollback;
