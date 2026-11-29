-- C5-T3 — ESSAI ANNULÉ : comportement ACTUEL de nils_ordre_appliquer face aux trois événements historiques `_compte` (protocole SECURITY §4.3, huit cas T3-a…T3-h).
-- NON LANCÉ. Aucune exécution avant : dossier conforme (DOSSIERS_ESSAIS_ANNULES_28-11.md) + GO distinct de Kris.
-- Environnement : EOS Recette obaggzabonueuzgwxmja. Session : postgres, UN seul psql ; transaction terminée par ROLLBACK (aucun COMMIT). Appels sous service_role (rôle réel du conducteur ; postgres a SET TRUE sur service_role).
-- Données : SYNTH-CORE-MEM-* uniquement (membres existants A et C ; membre transitoire SYNTH-CORE-MEM-T3 et tours explicites 9200201-9200204, séquence 88 non consommée).
-- Interdits : toute écriture persistante ; toute modification/suppression des trois événements ; tout appel sous un rôle mnemo_*.
-- Objet central : T3-a/b/c prouvent que la GARDE DE FICHE précède la recherche de doublon : l'événement historique de même event_id existe (rempli), donc un contrôle de doublon exécuté AVANT la garde renverrait « doublon » ; l'attendu est « refuse / fiche_non_verifiable ».
-- Fixtures et relevés sous postgres ; appels sous service_role. Résultat final dans la table temporaire res.
begin;
set local lock_timeout = '3s';
create temp table res(test text, ok boolean, attendu text, observe text);
grant all on res to service_role;
create temp table avant_cmp as select
  (select count(*) from public.nils_ordre_evenements) evt, (select count(*) from public.nils_ordre_registre) reg,
  (select md5(coalesce(string_agg(x::text,'|' order by x::text),'')) from public.nils_ordre_evenements x where x.tour_id in (9000003,9000009,9000010)) evt_trois,
  (select md5(coalesce(string_agg(x::text,'|' order by x::text),'')) from public.nils_ordre_evenements x) evt_tous,
  (select md5(coalesce(string_agg(x::text,'|' order by x::text),'')) from public.nils_ordre_registre x) reg_tous,
  (select count(*) from public.nils_orch_tours) tours, (select last_value from public.nils_orch_tours_id_seq) seq;
select * from avant_cmp;   -- à NOTER (evt 40, reg 18, evt_tous 41e1d0f4…, reg_tous 66fd57f8…, tours 57, seq 88) ; refaire sans la table temporaire après le rollback
-- Contrôle de prémisse (lecture) : les trois événements historiques existent et les tours sont tels que relevés.
insert into res select 'PREMISSE tours historiques',
  (select count(*) from public.nils_orch_tours where (id,fiche_id is null) in ((9000009,true),(9000010,true)) and statut='termine')=2
  and (select fiche_id from public.nils_orch_tours where id=9000003)='FICHE-CORE-A1'
  and (select count(*) from public.nils_ordre_evenements where event_id in (
        'SYNTH-CORE-MEM-C|_compte|mnemo|carnet|9000009|1000','SYNTH-CORE-MEM-C|_compte|mnemo|carnet|9000010|1000','SYNTH-CORE-MEM-A|_compte|mnemo|carnet|9000003|1000'))=3,
  '9000009 et 9000010 fiche NULL termine ; 9000003 fiche FICHE-CORE-A1 ; 3 événements _compte présents', 'voir ok';
-- Fixtures (sous postgres) : un tour _compte légitime, deux tours _compte pour A→B→A et oubli+déclaration, un tour fiche NULL.
insert into public.nils_orch_tours(id,session_id,membre_id,fiche_id,statut,message) overriding system value values
 (9200201,'SYNTH-CORE-MEM-SESS-T3','SYNTH-CORE-MEM-T3','_compte','termine','t3g oubli puis declaration'),
 (9200202,'SYNTH-CORE-MEM-SESS-T3','SYNTH-CORE-MEM-T3','_compte','termine','t3h A B A'),
 (9200203,'SYNTH-CORE-MEM-SESS-T3','SYNTH-CORE-MEM-T3',null,'termine','t3i sans portee'),
 (9200204,'SYNTH-CORE-MEM-SESS-T3','SYNTH-CORE-MEM-T3','_compte','termine','t3e temoin positif');
set local role service_role;
-- T3-a : cas historique exact, tour 9000009 (fiche NULL), p_fiche '_compte', op 1000, hash h-c9
insert into res select 'T3-a 9000009 / _compte / 1000 / h-c9', r->>'resultat'='refuse' and r->>'motif'='fiche_non_verifiable', 'refuse / fiche_non_verifiable (PAS doublon)', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-C','_compte','mnemo','carnet','SYNTH-CORE-MEM-SESS-C1',9000009,1000,'fait','h-c9') r) x;
-- T3-b : tour 9000010, hash h-c10
insert into res select 'T3-b 9000010 / _compte / 1000 / h-c10', r->>'resultat'='refuse' and r->>'motif'='fiche_non_verifiable', 'refuse / fiche_non_verifiable (PAS doublon)', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-C','_compte','mnemo','carnet','SYNTH-CORE-MEM-SESS-C1',9000010,1000,'fait','h-c10') r) x;
-- T3-c : tour 9000003 (fiche FICHE-CORE-A1), p_fiche '_compte', hash h-a-compte
insert into res select 'T3-c 9000003 / _compte / 1000 / h-a-compte', r->>'resultat'='refuse' and r->>'motif'='fiche_non_verifiable', 'refuse / fiche_non_verifiable (PAS doublon)', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-A','_compte','mnemo','carnet','SYNTH-CORE-MEM-SESS-A1',9000003,1000,'fait','h-a-compte') r) x;
-- T3-c2 (contraste) : même tour, fiche CONFORME, événement historique `obsolete` de même event_id : la garde passe, la recherche de doublon répond
insert into res select 'T3-c2 9000003 / FICHE-CORE-A1 / 1000 / h-c-t3 (contraste)', r->>'resultat'='doublon' and r->>'precedent'='obsolete', 'doublon, precedent obsolete (la garde est passée)', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-A','FICHE-CORE-A1','mnemo','carnet','SYNTH-CORE-MEM-SESS-A1',9000003,1000,'fait','h-c-t3') r) x;
-- T3-d : fiche NULL
insert into res select 'T3-d 9000009 / p_fiche NULL', r->>'resultat'='refuse' and r->>'motif'='fiche_absente', 'refuse / fiche_absente', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-C',null,'mnemo','carnet','SYNTH-CORE-MEM-SESS-C1',9000009,1000,'fait','h-c9') r) x;
-- T3-i : fiche NULL sur clé neuve (aucun événement antérieur) : le refus ne dépend pas d'un événement existant
insert into res select 'T3-i 9200203 (fiche NULL) / _compte / clé neuve', r->>'resultat'='refuse' and r->>'motif'='fiche_non_verifiable', 'refuse / fiche_non_verifiable', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','carnet-t3i','SYNTH-CORE-MEM-SESS-T3',9200203,1000,'fait','h-t3i') r) x;
-- T3-e : témoin positif, tour _compte légitime
insert into res select 'T3-e 9200204 (_compte) / carnet-t3e / 1000 / h-t3e', r->>'resultat'='applique', 'applique', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','carnet-t3e','SYNTH-CORE-MEM-SESS-T3',9200204,1000,'fait','h-t3e') r) x;
insert into res select 'T3-e bis rejeu identique', r->>'resultat'='doublon', 'doublon', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','carnet-t3e','SYNTH-CORE-MEM-SESS-T3',9200204,1000,'fait','h-t3e') r) x;
-- T3-f : même ordinal, contenu différent
insert into res select 'T3-f meme op 1000, hash different', r->>'resultat'='conflit', 'conflit / meme_ordinal_contenu_different, rien d''enregistre', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','carnet-t3e','SYNTH-CORE-MEM-SESS-T3',9200204,1000,'fait','h-t3e-autre') r) x;
-- T3-g (A-7) : oubli (T,0) puis déclaration (T,1) dans le MÊME tour. Résultat CONSIGNÉ TEL QUEL (ok = NULL : information, pas un échec).
insert into res select 'T3-g.1 oubli (9200201,0)', r->>'resultat'='applique', 'applique', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','engagement:t3g','SYNTH-CORE-MEM-SESS-T3',9200201,0,'oubli',null) r) x;
insert into res select 'T3-g.2 declaration (9200201,1) apres oubli du meme tour [INFO A-7]', null, 'consigne tel quel ; "applique" = defaut A-7 demontre (frontiere effacee)', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','engagement:t3g','SYNTH-CORE-MEM-SESS-T3',9200201,1,'fait','h-t3g') r) x;
insert into res select 'T3-g.3 registre apres T3-g.2 [INFO]', null, 'oubli_tour_id NULL si la frontiere a ete effacee', coalesce((select 'oubli='||coalesce(oubli_tour_id::text,'NULL')||'/'||coalesce(oubli_op::text,'NULL')||' dernier='||coalesce(dernier_tour_id::text,'NULL')||'/'||coalesce(dernier_op::text,'NULL') from public.nils_ordre_registre where membre_id='SYNTH-CORE-MEM-T3' and objet_cle='engagement:t3g'),'AUCUNE LIGNE');
-- T3-h (A-6) : A puis B puis A dans le même tour. Résultat CONSIGNÉ TEL QUEL.
insert into res select 'T3-h.1 A (9200202,1)', r->>'resultat'='applique', 'applique', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','engagement:t3h','SYNTH-CORE-MEM-SESS-T3',9200202,1,'fait','hA') r) x;
insert into res select 'T3-h.2 B (9200202,2)', r->>'resultat'='applique', 'applique', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','engagement:t3h','SYNTH-CORE-MEM-SESS-T3',9200202,2,'fait','hB') r) x;
insert into res select 'T3-h.3 retour a A (9200202,3) [INFO A-6]', null, 'consigne tel quel ; "doublon / op_idx_different_meme_contenu" = defaut A-6 demontre (etat final reste B)', r::text
  from (select public.nils_ordre_appliquer('SYNTH-CORE-MEM-T3','_compte','mnemo','engagement:t3h','SYNTH-CORE-MEM-SESS-T3',9200202,3,'fait','hA') r) x;
insert into res select 'T3-h.4 registre apres retour a A [INFO]', null, 'dernier_hash = hB si A-6 demontre', coalesce((select 'dernier_hash='||coalesce(dernier_hash,'NULL')||' dernier='||dernier_tour_id||'/'||dernier_op from public.nils_ordre_registre where membre_id='SYNTH-CORE-MEM-T3' and objet_cle='engagement:t3h'),'AUCUNE LIGNE');
reset role;
-- contrôles internes à la transaction : les trois événements historiques sont intacts
insert into res select 'INTEGRITE trois evenements historiques', md5(coalesce(string_agg(x::text,'|' order by x::text),''))=(select evt_trois from avant_cmp), 'identique a avant_cmp.evt_trois', md5(coalesce(string_agg(x::text,'|' order by x::text),''))
  from public.nils_ordre_evenements x where x.tour_id in (9000003,9000009,9000010);
select * from res order by 1;
select count(*) filter (where ok is false) as echecs, count(*) filter (where ok is null) as informations, count(*) as lignes from res;
rollback;
-- APRÈS LE ROLLBACK (requêtes distinctes, hors transaction) : 00_RELEVE_COMMUN et E1-13 v2 ; évènements 40 / 41e1d0f4…, registre 18 / 66fd57f8…, 57 tours, séquence 88, les trois événements historiques inchangés.
-- Écart attendu du compteur pg_stat_statements « nils_ordre_appliquer » : égal au nombre d'instructions de l'essai (non transactionnel, attendu) ; o1 et carnet_oublier(4) : INCHANGÉS (2 et 1). Sinon : arrêt.
