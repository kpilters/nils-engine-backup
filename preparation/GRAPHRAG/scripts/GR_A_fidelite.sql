-- GR_A_fidelite : controle de fidelite en LECTURE, apres installation (L-2). Une seule instruction. Genere : ne pas modifier.
-- Ne lit ni kg_reglage ni table de joueur. L'egalite complete attributs, origine, condition, ontologie est controlee par l'installation.
-- Passage : pg_acces.ps1, operation lire, texte de ce fichier en -Requete. Role du connecteur etabli (B-b) : oui.
select controle, attendu, obtenu, (obtenu is not distinct from attendu) as conforme from (
select 'noeuds' as controle, '224' as attendu, (select count(*) from public.kg_noeud)::text as obtenu
union all
select 'noeuds valides' as controle, '224' as attendu, (select count(*) from public.kg_noeud where statut = 'valide')::text as obtenu
union all
select 'liens' as controle, '707' as attendu, (select count(*) from public.kg_lien)::text as obtenu
union all
select 'liens valides' as controle, '704' as attendu, (select count(*) from public.kg_lien where statut = 'valide')::text as obtenu
union all
select 'liens retires' as controle, '3' as attendu, (select count(*) from public.kg_lien where statut = 'retire')::text as obtenu
union all
select 'exercices' as controle, '83' as attendu, (select count(*) from public.kg_exercice)::text as obtenu
union all
select 'exercices putting' as controle, '33' as attendu, (select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'putting')::text as obtenu
union all
select 'exercices petit jeu' as controle, '50' as attendu, (select count(*) from public.kg_exercice x join public.kg_noeud n on n.id = x.noeud_id where n.secteur = 'petit_jeu')::text as obtenu
union all
select 'essais, declarations, poids, historique' as controle, '0' as attendu, (select (select count(*) from public.kg_essai) + (select count(*) from public.kg_declaration) + (select count(*) from public.kg_poids) + (select count(*) from public.kg_poids_version) + (select count(*) from public.kg_historique))::text as obtenu
union all
select 'reglages : notes non nulles' as controle, '0' as attendu, (select count(*) from public.nils_reglages where note is not null)::text as obtenu
union all
select 'empreinte noeuds' as controle, 'f09a4723edd1ec30a8452d1d43a9e245' as attendu, (select md5(string_agg(concat_ws(chr(31), id, type, coalesce(secteur,''), libelle, statut), chr(10) order by id collate "C")) from public.kg_noeud)::text as obtenu
union all
select 'empreinte liens' as controle, '05ae0ed9e58a8fc9351898dcf2597558' as attendu, (select md5(string_agg(concat_ws(chr(31), id::text, source, type, coalesce(cible,''), coalesce(cible_type,''), coalesce(cible_ref,''), trim_scale(poids)::text, coalesce(condition->>'reponse',''), statut), chr(10) order by id)) from public.kg_lien)::text as obtenu
union all
select 'empreinte exercices' as controle, '34432b3ccd9aff6030138cb532fcafe6' as attendu, (select md5(string_agg(concat_ws(chr(31), noeud_id, consigne, coalesce(dispositif,''), coalesce(materiel_texte,''), difficulte::text, coalesce(duree_min::text,''), coalesce(critere_reussite,''), coalesce(variante_facile,''), coalesce(variante_difficile,''), array_to_string(lieu,','), array_to_string(niveau,','), array_to_string(materiel,',')), chr(10) order by noeud_id collate "C")) from public.kg_exercice)::text as obtenu
union all
select 'sante (sans la branche kg_usage)' as controle, '0' as attendu, (select count(*) from (
 select n.id from public.kg_noeud n where n.statut = 'valide' and (
     (n.type = 'symptome' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'revele' and l.statut = 'valide'))
  or (n.type = 'cause' and not coalesce((n.attributs->>'hors_secteur')::boolean, false) and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'se_corrige_par' and l.statut = 'valide'))
  or (n.type = 'levier' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 's_entraine_par' and l.statut = 'valide'))
  or (n.type = 'exercice' and not exists (select 1 from public.kg_lien l where l.source = n.id and l.type = 'appuye_sur' and l.statut = 'valide') and not (n.attributs ? 'auteur' and n.valide_par is not null)))
 union all
 select n.id from public.kg_noeud n where n.statut = 'valide' and n.type not in ('symptome','famille','question')
   and not exists (select 1 from public.kg_lien l where l.cible = n.id and l.statut = 'valide')
 union all
 select q.id from public.kg_noeud q
  join (select source, condition->>'reponse' as rep, array_agg(cible order by cible) as causes from public.kg_lien where type = 'departage' and statut = 'valide' group by 1, 2) a on a.source = q.id
  join (select source, condition->>'reponse' as rep, array_agg(cible order by cible) as causes from public.kg_lien where type = 'departage' and statut = 'valide' group by 1, 2) b on b.source = q.id and a.rep < b.rep and a.causes = b.causes
 union all
 select n.id from public.kg_noeud n where n.statut = 'propose' and (n.doublon_de is not null or n.cree_le < now() - interval '14 days')
) s)::text as obtenu
union all
select 'definition kg_niveau' as controle, 'd4b21cfc0c3f755e316f0c41fc21ca7f' as attendu, (select md5(pg_get_functiondef(to_regprocedure('public.kg_niveau(text, text, numeric)'))))::text as obtenu
union all
select 'definition kg_classer_exercices' as controle, 'ed7853e66f2475c73c7a8aef53965dca' as attendu, (select md5(pg_get_functiondef(to_regprocedure('public.kg_classer_exercices(text, text, text, numeric, text[])'))))::text as obtenu
union all
select 'definition kg_consulter' as controle, '71b9d9b4f83f1a2cd85c6d67628ec6e8' as attendu, (select md5(pg_get_functiondef(to_regprocedure('public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])'))))::text as obtenu
union all
select 'definition kg_marquer_doublon' as controle, 'fc5e7da004ca71b76d83aa2c23440fb3' as attendu, (select md5(pg_get_functiondef(to_regprocedure('public.kg_marquer_doublon()'))))::text as obtenu
union all
select 'definition kg_controle_plafond' as controle, '1443be0cbbd38cb6e7921d66df226097' as attendu, (select md5(pg_get_functiondef(to_regprocedure('public.kg_controle_plafond()'))))::text as obtenu
union all
select 'definition kg_journaliser' as controle, '00baef48fcace5ba1d4289ee3627f316' as attendu, (select md5(pg_get_functiondef(to_regprocedure('public.kg_journaliser()'))))::text as obtenu
union all
select 'fonctions kg_*' as controle, '6' as attendu, (select count(*) from pg_proc p where p.pronamespace = 'public'::regnamespace and starts_with(p.proname::text, 'kg_'))::text as obtenu
union all
select 'fonctions kg_* SECURITY DEFINER' as controle, '0' as attendu, (select count(*) from pg_proc p where starts_with(p.proname::text, 'kg_') and p.prosecdef)::text as obtenu
union all
select 'role d''ecriture des agents : SELECT herite (tables du lot)' as controle, '10' as attendu, (select count(*) from pg_roles g, unnest(array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) t where g.rolname = 'nils_poseidon_ecriture' and has_table_privilege(g.oid, to_regclass('public.' || t), 'SELECT'))::text as obtenu
union all
select 'politiques ouvertes a public ou au role d''ecriture' as controle, '0' as attendu, (select count(*) from pg_policy p where p.polrelid in (select to_regclass('public.' || t) from unnest(array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) t) and (0 = any (p.polroles) or exists (select 1 from pg_roles g where g.rolname = 'nils_poseidon_ecriture' and g.oid = any (p.polroles))))::text as obtenu
union all
select 'tables du lot sans RLS' as controle, '0' as attendu, (select count(*) from unnest(array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) t left join pg_class c on c.oid = to_regclass('public.' || t) where c.relrowsecurity is not true)::text as obtenu
union all
select 'droits de table de public, anon, authenticated' as controle, '0' as attendu, (select count(*) from unnest(array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) t, unnest(array['public','anon','authenticated']) r, unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) pr where has_table_privilege(r, 'public.' || t, pr))::text as obtenu
union all
select 'execution par public, anon, authenticated' as controle, '0' as attendu, (select count(*) from unnest(array['public.kg_niveau(text, text, numeric)', 'public.kg_classer_exercices(text, text, text, numeric, text[])', 'public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])', 'public.kg_marquer_doublon()', 'public.kg_controle_plafond()', 'public.kg_journaliser()']::text[]) f, unnest(array['public','anon','authenticated']) r where has_function_privilege(r, f, 'EXECUTE'))::text as obtenu
union all
select 'connecteur : lectures manquantes' as controle, '0' as attendu, (select count(*) from unnest(array['kg_noeud', 'kg_lien', 'kg_exercice', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) t where not coalesce((select has_table_privilege(g.oid, to_regclass('public.' || t), 'SELECT') from pg_roles g where g.rolname = 'n8n_recette_eos'), false))::text as obtenu
union all
select 'connecteur : droits d''ecriture' as controle, '0' as attendu, (select count(*) from pg_roles g, unnest(array['kg_ontologie', 'kg_noeud', 'kg_lien', 'kg_exercice', 'kg_historique', 'kg_essai', 'kg_declaration', 'kg_poids_version', 'kg_poids', 'nils_reglages']::text[]) t, unnest(array['INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER']) pr where g.rolname = 'n8n_recette_eos' and has_table_privilege(g.oid, to_regclass('public.' || t), pr))::text as obtenu
union all
select 'connecteur : lectures non prevues (historique, ontologie, secteurs)' as controle, '0' as attendu, (select count(*) from pg_roles g, unnest(array['kg_historique', 'kg_ontologie', 'conseil_secteurs']::text[]) t where g.rolname = 'n8n_recette_eos' and has_any_column_privilege(g.oid, to_regclass('public.' || t), 'SELECT'))::text as obtenu
union all
select 'connecteur : role present' as controle, '1' as attendu, (select count(*) from pg_roles where rolname = 'n8n_recette_eos')::text as obtenu
union all
select 'connecteur : executions manquantes' as controle, '0' as attendu, (select count(*) from unnest(array['public.kg_niveau(text, text, numeric)', 'public.kg_classer_exercices(text, text, text, numeric, text[])', 'public.kg_consulter(text, text, text[], text[], text, text, numeric, text[])']::text[]) f where not coalesce((select has_function_privilege(g.oid, to_regprocedure(f), 'EXECUTE') from pg_roles g where g.rolname = 'n8n_recette_eos'), false))::text as obtenu
) f
order by conforme, controle;
