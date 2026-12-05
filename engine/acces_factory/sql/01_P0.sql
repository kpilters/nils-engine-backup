-- ACC-FACTORY P0 (proposition §3) : AVANT creation. Attendu : 0 sur les quatre lignes. Sinon arret, sans recopier le texte trouve.
-- NON EXECUTE. Lecture de catalogue seule, rend des comptes.
begin read only;
with m(r) as (select '(xkeysib-|xsmtpsib-|eyJ[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|bearer\s+[A-Za-z0-9._-]{16,}|(secret|token|api_?key|password)\w*[^;=\n]{0,30}:?=\s*''[^'']{8,}'')')
select 'fonctions' lieu, count(*) from pg_proc p, m where p.prosrc ~* m.r
union all select 'vues', count(*) from pg_views v, m where v.definition ~* m.r
union all select 'declencheurs', count(*) from pg_trigger t, m where not t.tgisinternal and (pg_get_triggerdef(t.oid) ~* m.r or pg_get_triggerdef(t.oid) ~* 'authorization|apikey|secret')
union all select 'reglages', count(*) from pg_db_role_setting d, unnest(d.setconfig) c where split_part(c,'=',1) ~* 'secret|token|password|key';
rollback;
