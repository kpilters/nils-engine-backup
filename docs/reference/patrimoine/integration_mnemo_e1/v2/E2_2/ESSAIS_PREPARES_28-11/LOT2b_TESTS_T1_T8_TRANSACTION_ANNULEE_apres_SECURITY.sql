-- LOT 2b (C-6/N-1) — HUIT TESTS T1–T8 + périmètre SYNTH-E2-T. TRANSACTION ANNULÉE. NON LANCÉ (aucun test en base avant ratification SECURITY + GO de Kris).
-- Session : postgres, un seul psql. Fixtures : compte SYNTH-E2-T, fiches e2f10000-0000-4000-8000-00000000000{1,2}, tours ids EXPLICITES 9200001+ (séquence des tours non consommée : reste 88).
-- Les appels de fonction se font sous nils_ordre_proprietaire (SET ROLE permis à postgres) ; fixtures et relevés sous postgres.
-- Chaque test est joué en phase AVANT (corps actuel) puis APRÈS (corps corrigé, appliqué DANS la transaction) ; rollback final : rien ne persiste.
-- AVANT : T1, T2, T5b doivent être FAUX (démonstration du défaut N-1). APRÈS : tous VRAIS.
-- Contrôle final : tours_total, séquence, comptes annexes et empreinte des corps relevés par la requête « avant_cmp » puis à nouveau APRÈS rollback (à comparer).
begin;
create temp table res(phase text, test text, ok boolean, detail text);
create temp table avant_cmp as select
  (select count(*) from public.nils_orch_tours) tours, (select last_value from public.nils_orch_tours_id_seq) seq,
  (select count(*) from public.nils_ordre_registre) reg, (select count(*) from public.nils_ordre_evenements) evt,
  (select count(*) from public.nils_tour_qualification) qual, (select count(*) from public.carnet_oublis) oub, (select count(*) from public.carnet_journal) jr,
  (select md5(string_agg(oid::regprocedure::text||md5(prosrc),'|' order by oid::regprocedure::text)) from pg_proc where pronamespace='public'::regnamespace) corps;
select * from avant_cmp;   -- à NOTER : refaire cette requête (sans la table temporaire) après le rollback
grant all on res to nils_ordre_proprietaire;
insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
 (9200001,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Joue le dimanche'),
 (9200002,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Aime le putting'),
 (9200003,'s-e2-t-01','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000001','termine','Joue le dimanche encore'),
 (9200004,'s-e2-t-02','SYNTH-E2-T','e2f10000-0000-4000-8000-000000000002','termine','Autre fiche');
create temp table emp as select public.nils_empreinte_ligne('Joue le dimanche') e1, public.nils_empreinte_ligne('Aime le putting') e2;
grant select on emp to nils_ordre_proprietaire;
create function pg_temp.front(p_obj text) returns text language sql as $$ select coalesce((select oubli_tour_id::text||'/'||coalesce(oubli_op::text,'NULL') from public.nils_ordre_registre where membre_id='SYNTH-E2-T' and composant='mnemo' and objet_cle=p_obj),'AUCUNE') $$;
create function pg_temp.nb_reg() returns bigint language sql as $$ select count(*) from public.nils_ordre_registre where membre_id='SYNTH-E2-T' $$;
create function pg_temp.reset() returns void language plpgsql as $$ begin
  delete from public.nils_ordre_registre where membre_id='SYNTH-E2-T'; delete from public.nils_ordre_evenements where membre_id='SYNTH-E2-T'; delete from public.nils_tour_qualification where membre_id='SYNTH-E2-T'; end $$;
create function pg_temp.run(p text) returns void language plpgsql as $$
declare m text:='SYNTH-E2-T'; f1 text:='e2f10000-0000-4000-8000-000000000001'; f2 text:='e2f10000-0000-4000-8000-000000000002';
  v1 text; v2 text; r text; n bigint;
begin
  select e1, e2 into v1, v2 from emp;
  -- T1 : sans qualification, frontière existante -> inchangée
  perform pg_temp.reset();
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200003,v1,m,'demande_oubli','core');
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200003);
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200002);
  insert into res values (p,'T1 sans qualification : frontière inchangée', r='absente' and pg_temp.front('ligne:'||v1) like '9200003/%', r||' / '||pg_temp.front('ligne:'||v1));
  -- T2 : qualification valide, tour plus ancien (obsolete) -> inchangée
  perform pg_temp.reset();
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200003,v1,m,'demande_oubli','core'),(9200001,v1,m,'demande_oubli','core');
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200003);
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200001);
  insert into res values (p,'T2 obsolète : frontière inchangée', r='absente' and pg_temp.front('ligne:'||v1) like '9200003/%', r||' / '||pg_temp.front('ligne:'||v1));
  -- T3 : qualification valide, tour plus récent -> avance
  perform pg_temp.reset();
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200001,v1,m,'demande_oubli','core'),(9200003,v1,m,'demande_oubli','core');
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200001);
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200003);
  insert into res values (p,'T3 plus récent : frontière avancée', r='inscrite' and pg_temp.front('ligne:'||v1) like '9200003/%', r||' / '||pg_temp.front('ligne:'||v1));
  -- T4 : même tour rejoué (doublon) -> inscrite, inchangée
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200003);
  insert into res values (p,'T4 doublon : inscrite, inchangée', r='inscrite' and pg_temp.front('ligne:'||v1) like '9200003/%', r||' / '||pg_temp.front('ligne:'||v1));
  -- T5 : qualification valide mais tour hors (membre, fiche) -> aucune écriture
  perform pg_temp.reset();
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200004,v2,m,'demande_oubli','core');
  r := public.nils_ordre_ligne_oubli(m,f1,v2,9200004)||'/'||public.nils_ordre_ligne_oubli('AUTRE-MEMBRE',f2,v2,9200004);
  insert into res values (p,'T5 tour hors (membre,fiche) : aucune écriture', r='absente/absente' and pg_temp.nb_reg()=0, r||' / registre='||pg_temp.nb_reg());
  -- T5b : même cas AVEC frontière préexistante -> préservée
  perform pg_temp.reset();
  insert into public.nils_tour_qualification(tour_id,empreinte,membre_id,qualification,source) values (9200003,v1,m,'demande_oubli','core');
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200003);
  r := public.nils_ordre_ligne_oubli(m,f2,v1,9200003);
  insert into res values (p,'T5b mauvaise fiche : frontière préservée', r='absente' and pg_temp.front('ligne:'||v1) like '9200003/%', r||' / '||pg_temp.front('ligne:'||v1));
  -- T6 : empreinte invalide / membre, fiche ou empreinte nuls -> absente, aucune écriture
  perform pg_temp.reset();
  r := public.nils_ordre_ligne_oubli(m,f1,'xyz',9200003)||'/'||coalesce(public.nils_ordre_ligne_oubli(null,f1,v1,9200003),'N')||'/'||coalesce(public.nils_ordre_ligne_oubli(m,null,v1,9200003),'N')||'/'||coalesce(public.nils_ordre_ligne_oubli(m,f1,null,9200003),'N');
  insert into res values (p,'T6 entrées invalides : absente, rien écrit', r='absente/absente/absente/absente' and pg_temp.nb_reg()=0, r||' / registre='||pg_temp.nb_reg());
  -- T7 : sans frontière préexistante ni qualification -> aucune ligne créée
  perform pg_temp.reset();
  r := public.nils_ordre_ligne_oubli(m,f1,v1,9200002);
  insert into res values (p,'T7 rien préexistant : aucune ligne créée', r='absente' and pg_temp.nb_reg()=0 and (select count(*) from public.nils_ordre_evenements where membre_id=m)=0, r||' / registre='||pg_temp.nb_reg());
end $$;
-- ===== phase AVANT : corps actuel
set local role nils_ordre_proprietaire;
select pg_temp.run('AVANT (corps actuel)');
reset role;
-- ===== correctif appliqué DANS la transaction (retour arrière = rollback)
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

-- ===== phase APRÈS : corps corrigé
set local role nils_ordre_proprietaire;
select pg_temp.run('APRES (corps corrigé)');
reset role;
-- ===== T8 : enchaînement par carnet_oublier_ligne (9 arguments)
-- Fonction exécutable seulement par mnemo_carnet_proprietaire et mnemo_nuit_appel (postgres ne peut pas les prendre).
-- T8a/T8b : contrôle statique du corps. T8c = appel réel sous le login de nuit, après application (« preuve finale » de SECURITY) : hors de cette transaction.
insert into res select 'STATIQUE','T8a délègue la frontière à nils_ordre_ligne_oubli, sans écrire elle-même le registre',
  position('public.nils_ordre_ligne_oubli(' in prosrc)>0 and position('nils_ordre_registre' in prosrc)=0, 'délégation, aucune écriture directe du registre'
  from pg_proc where oid='public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)'::regprocedure;
insert into res select 'STATIQUE','T8b oubli inscrit à carnet_oublis et journalisé avec la clé frontiere, indépendamment du résultat de la frontière',
  position('frontiere' in prosrc)>0 and position('insert into public.carnet_oublis' in prosrc)>0 and position('insert into public.carnet_journal' in prosrc)>0, 'frontiere = retour de la fonction ; oubli inscrit même si absente'
  from pg_proc where oid='public.carnet_oublier_ligne(text,text,text,text,bigint,text,text,jsonb,integer)'::regprocedure;
select * from res order by phase desc, test;
select count(*) filter (where phase like 'APRES%' and not ok) ko_apres, count(*) filter (where phase like 'AVANT%' and not ok) ko_avant_attendus_T1_T2_T5b from res;
rollback;
-- Après rollback : relancer la requête « avant_cmp » (sans temp table) : valeurs identiques ; séquence 88 ; md5 des corps = f1f214b98cfa8258a9d2f134967287fc.
