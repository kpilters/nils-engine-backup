-- GR_FID2_fonctions : controle complementaire en LECTURE des six fonctions kg_*. Une seule instruction. Genere par generer_GR_FID2.ps1 : ne pas modifier.
-- Source des attendus : GR_A_install.sql, sha256 46b53b054bb660dc2312a18a8e738fe09442808a1d66e69d60e26902c7d38bf9. Ne lit que le catalogue systeme.
-- Ne remplace pas GR_A_fidelite.sql. Verdict strict : le corps doit etre egal a l'octet a la source (fins de ligne LF).
-- La colonne diagnostic est informative et ne rend jamais une ligne conforme.
with att(nom, a_corps, sha, sha_crlf, a_sig, a_def, a_ret, a_attr, md5_def, md5_lignes) as (values
 ('kg_niveau',
  'octets=1664 car=1664 cr=0 lf=29 md5=edd3f0cdccb800412ee85e1a4b795f0e sha256=a963ab64a74d31b331f537950f3bc6645bd80bcbd5d10c57f36ff08186ad25b9',
  'a963ab64a74d31b331f537950f3bc6645bd80bcbd5d10c57f36ff08186ad25b9',
  'defb6b41e52842ffcaae512f7e45918709abbb6093d0119fe29b00babc2eccb7',
  'nargs=3 ndefauts=1 variadique=0 noms=p_membre,p_levier,p_index,niveau,source,jours_probants entrees=pg_catalog.text,pg_catalog.text,pg_catalog.numeric tous=pg_catalog.text,pg_catalog.text,pg_catalog.numeric,pg_catalog.text,pg_catalog.text,pg_catalog.int4 modes=i,i,i,t,t,t',
  'n=1 noeuds=CONST types=pg_catalog.numeric nuls=true',
  'type=pg_catalog.record ensemble=true colonnes=niveau:pg_catalog.text,source:pg_catalog.text,jours_probants:pg_catalog.int4',
  'genre=f langage=sql volatilite=s strict=false secdef=false leakproof=false parallele=u cout=100 lignes=1000 support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres',
  'd4b21cfc0c3f755e316f0c41fc21ca7f',
  'd41d8cd9,bedfc4e3,0fa9d863,0c2a4e8e,a1d49ec7,001018a9,83a49be7,5dee4f16,c0c1bce4,ea63e87b,cf0d4612,1b87b850,74feb3d1,2733c882,056a2fe0,5e2d1711,a10692b4,590bda30,2b31ff42,274e1c67,95887d39,ea6423af,4bc909cf,528745b0,5d433a89,aade502a,19d25529,98b88f97,9df71a18,d41d8cd9'),
 ('kg_classer_exercices',
  'octets=4152 car=4143 cr=0 lf=79 md5=5150afa28fe58b0e2960bbe8492f1aa7 sha256=8b86ef2b6ff62abacf7dc632c246105f3fc60b56b7bdc1a82418b6edde485a31',
  '8b86ef2b6ff62abacf7dc632c246105f3fc60b56b7bdc1a82418b6edde485a31',
  'b8c443afac4974f66d2548a9865a58796ab2176ae64e658b9cc4914d5d56a6fd',
  'nargs=5 ndefauts=4 variadique=0 noms=p_cause,p_membre,p_lieu,p_index,p_materiel,exercice_id,libelle,rang,adequation,niveau_joueur,niveau_ok,historique,variante,dernier_offert entrees=pg_catalog.text,pg_catalog.text,pg_catalog.text,pg_catalog.numeric,pg_catalog._text tous=pg_catalog.text,pg_catalog.text,pg_catalog.text,pg_catalog.numeric,pg_catalog._text,pg_catalog.text,pg_catalog.text,pg_catalog.int4,pg_catalog.numeric,pg_catalog.text,pg_catalog.bool,pg_catalog.text,pg_catalog.text,pg_catalog.timestamptz modes=i,i,i,i,i,t,t,t,t,t,t,t,t,t',
  'n=4 noeuds=CONST,CONST,CONST,CONST types=pg_catalog.text,pg_catalog.text,pg_catalog.numeric,pg_catalog._text nuls=true,true,true,true',
  'type=pg_catalog.record ensemble=true colonnes=exercice_id:pg_catalog.text,libelle:pg_catalog.text,rang:pg_catalog.int4,adequation:pg_catalog.numeric,niveau_joueur:pg_catalog.text,niveau_ok:pg_catalog.bool,historique:pg_catalog.text,variante:pg_catalog.text,dernier_offert:pg_catalog.timestamptz',
  'genre=f langage=sql volatilite=s strict=false secdef=false leakproof=false parallele=u cout=100 lignes=1000 support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres',
  'ed7853e66f2475c73c7a8aef53965dca',
  'd41d8cd9,011994d8,820225e7,721e0fee,77562f4f,0aef49a6,8fadb372,ab7c65ef,f34a62a4,9609abb5,7d3cc7bc,97ef72bf,e9cbaf19,11aad140,08a3d76a,d3eee2a3,d7434f43,fadfe08f,cdf2b068,c1cf08f9,f3ba3011,83e3e478,33ceb26d,15496c73,0e7f4fe4,e02351b9,867ea233,366298b1,e9d93d89,321cf4e7,ea63e87b,a3047223,7cb36df2,a1d49ec7,52d074f0,b1d92765,2411657a,ab3b7582,eafb885d,8db60df8,6261f491,91146ae2,a1a8e7b2,8cf5d669,2df91451,5220626f,828faef5,51d23bd9,dbaf2a1b,af9e5758,bd817e7d,dbc80efa,98f17af9,9ed0d9da,7078b009,a3c59a2d,8e8c3c2d,7e0040ce,7464e4d6,4987cd15,000f9499,66889053,ca33c7e6,573a9271,0b59eb16,a8488dbb,29c5d954,67c047b9,1fecb741,90162d11,3ba0b366,cac4fa48,2a5cdd9b,31dc6f92,23d0d89d,b513da5d,1e66f0c6,9775e2d9,7dbe19e5,d41d8cd9'),
 ('kg_consulter',
  'octets=5656 car=5653 cr=0 lf=93 md5=c0d6b2420cc9d0080d1fe1052ad07b35 sha256=1e5fff69341d6cc034e5fbb8fd35d0bb6aede7512da60fe60350047eea03e541',
  '1e5fff69341d6cc034e5fbb8fd35d0bb6aede7512da60fe60350047eea03e541',
  '9ae79c05040d90a456bdb2ed8627d64b0c384e843fba9029bfffdc544acd197f',
  'nargs=8 ndefauts=6 variadique=0 noms=p_intention,p_symptome,p_causes,p_questions_posees,p_membre,p_lieu,p_index,p_materiel entrees=pg_catalog.text,pg_catalog.text,pg_catalog._text,pg_catalog._text,pg_catalog.text,pg_catalog.text,pg_catalog.numeric,pg_catalog._text tous=aucun modes=aucun',
  'n=6 noeuds=CONST,CONST,CONST,CONST,CONST,CONST types=pg_catalog._text,pg_catalog._text,pg_catalog.text,pg_catalog.text,pg_catalog.numeric,pg_catalog._text nuls=true,true,true,true,true,true',
  'type=pg_catalog.jsonb ensemble=false colonnes=aucun',
  'genre=f langage=plpgsql volatilite=s strict=false secdef=false leakproof=false parallele=u cout=100 lignes=0 support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres',
  '71b9d9b4f83f1a2cd85c6d67628ec6e8',
  'd41d8cd9,b9844dc4,fe7289d3,ae2a6618,8d589afa,d58b577f,200a2691,70d493f1,300b05e4,e14f5103,5cf193c4,2218765f,e14f5103,f3efac4f,28dbebb2,04e23301,5a0775bf,d25a0f77,49a2f948,2b0d4ef8,e14f5103,c4507c76,dc4d91b7,e14f5103,e28fbf84,dd016cdd,6b7791b8,67960845,e14f5103,ea6763bf,8e56ca47,6921a66c,76533373,ca4760ba,7bb7581f,2b4df6e6,87d49407,50d6d611,9864b3fe,df72f13c,cba76f7f,4df5f210,bd5867aa,964bcac0,4d8a86ac,ce92b4bf,fa4df889,29b1d6f3,fd4b8d9c,b3bd3f7c,212bef2c,87d49407,b6bcbd0e,9864b3fe,ee4d8ba2,b0bd81ea,8e9e92f7,823a8306,e6396d02,e14f5103,e14f5103,0baf21cd,b4ae4d2d,adf0bca8,91feae5e,a306594d,8e22089f,fd9e99b1,2e5c7348,19ea64ec,75db7aa2,e14f5103,77ea83ee,78163e69,036bf657,e6715659,e14f5103,4722c6fc,e708b692,e14f5103,ede92c9e,5b183799,ae168177,c13dc473,48aa2732,87ff2a68,e14f5103,1d69b831,60590d28,5853e3a6,d4664c33,523d85b1,5c885c0e,6ce286d9'),
 ('kg_marquer_doublon',
  'octets=552 car=552 cr=0 lf=16 md5=fac4036b0e686cfa1e1b9bb03598ea81 sha256=8e1f60b1aa68dc5f88d62f5d436d2ba5e1379f3ea186a2ae126a8eecd82eeed1',
  '8e1f60b1aa68dc5f88d62f5d436d2ba5e1379f3ea186a2ae126a8eecd82eeed1',
  '26317059e73bdcbda627f2ed1313016a589cdf4da2e19f5d68ebfd8a5459ca82',
  'nargs=0 ndefauts=0 variadique=0 noms=aucun entrees=aucun tous=aucun modes=aucun',
  'n=0 noeuds=aucun types=aucun nuls=aucun',
  'type=pg_catalog.trigger ensemble=false colonnes=aucun',
  'genre=f langage=plpgsql volatilite=v strict=false secdef=false leakproof=false parallele=u cout=100 lignes=0 support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres',
  'fc5e7da004ca71b76d83aa2c23440fb3',
  'd41d8cd9,b290197b,8d589afa,945d468a,dba37a2a,51726888,5f1ac418,b5776725,e9619526,64910510,03d7a6b1,ce92b4bf,ec1b471e,98396a11,e14f5103,0d6f4bb2,6ce286d9'),
 ('kg_controle_plafond',
  'octets=1062 car=1060 cr=0 lf=21 md5=cc0de2ec27f69e3b65ee1db7f4cb810a sha256=c08c188a7a9d9f72cb677e13221450154d53b606813c62fcb5be004ff0382e06',
  'c08c188a7a9d9f72cb677e13221450154d53b606813c62fcb5be004ff0382e06',
  'f5385b9338cf6761bbf09f611d6f43528df4b12c7524f283d4a8dfdaa55cb86a',
  'nargs=0 ndefauts=0 variadique=0 noms=aucun entrees=aucun tous=aucun modes=aucun',
  'n=0 noeuds=aucun types=aucun nuls=aucun',
  'type=pg_catalog.trigger ensemble=false colonnes=aucun',
  'genre=f langage=plpgsql volatilite=v strict=false secdef=false leakproof=false parallele=u cout=100 lignes=0 support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres',
  '1443be0cbbd38cb6e7921d66df226097',
  'd41d8cd9,d5e29474,8d589afa,e727de73,2fe171c9,b4912a15,8bb16fae,4a196904,942cecae,11fa831f,25eb1f81,e7a848c2,38b7d55d,da83ac02,e81560da,819dbaf1,e14f5103,847d5b86,137d1079,e14f5103,0d6f4bb2,6ce286d9'),
 ('kg_journaliser',
  'octets=541 car=541 cr=0 lf=11 md5=fcabeadf5c5a52eb78294fd0c869157a sha256=d746f0305b89b94e78e7f7141da7a8f07f7ebce28608e705a61aed98a3a65e3d',
  'd746f0305b89b94e78e7f7141da7a8f07f7ebce28608e705a61aed98a3a65e3d',
  '0afaf9734f3ed9fad078bb7eff74aece24665fd8f6cd4d2dfe13b71d47eea776',
  'nargs=0 ndefauts=0 variadique=0 noms=aucun entrees=aucun tous=aucun modes=aucun',
  'n=0 noeuds=aucun types=aucun nuls=aucun',
  'type=pg_catalog.trigger ensemble=false colonnes=aucun',
  'genre=f langage=plpgsql volatilite=v strict=false secdef=false leakproof=false parallele=u cout=100 lignes=0 support=0 transforms=aucun config=aucun binaire=aucun corps_sql=aucun proprietaire=postgres',
  '00baef48fcace5ba1d4289ee3627f316',
  'd41d8cd9,f0c494ac,8d589afa,f4e566b8,9dc1bed1,22093bba,edceebdd,e9de069a,5c37ba3c,bae1232e,ce789c82,6ce286d9')
),
obt as (
 select p.proname::text as nom,
  concat_ws(' ',
   'octets=' || octet_length(convert_to(p.prosrc, 'UTF8')),
   'car=' || length(p.prosrc),
   'cr=' || (length(p.prosrc) - length(replace(p.prosrc, chr(13), ''))),
   'lf=' || (length(p.prosrc) - length(replace(p.prosrc, chr(10), ''))),
   'md5=' || md5(p.prosrc),
   'sha256=' || encode(sha256(convert_to(p.prosrc, 'UTF8')), 'hex')) as o_corps,
  encode(sha256(convert_to(p.prosrc, 'UTF8')), 'hex') as sha,
  encode(sha256(convert_to(replace(p.prosrc, chr(13), ''), 'UTF8')), 'hex') as sha_sans_cr,
  md5(replace(p.prosrc, chr(13), '')) as md5_sans_cr,
  replace(p.prosrc, chr(13), '') as texte_sans_cr,
  md5(pg_get_functiondef(p.oid)) as def,
  md5(replace(pg_get_functiondef(p.oid), chr(13), '')) as def_sans_cr,
  concat_ws(' ',
   'nargs=' || p.pronargs,
   'ndefauts=' || p.pronargdefaults,
   'variadique=' || p.provariadic::text,
   'noms=' || coalesce(nullif(array_to_string(p.proargnames, ','), ''), 'aucun'),
   'entrees=' || coalesce((select string_agg(n.nspname::text || '.' || t.typname::text, ',' order by u.rg) from unnest(p.proargtypes::oid[]) with ordinality u(ty, rg) join pg_type t on t.oid = u.ty join pg_namespace n on n.oid = t.typnamespace), 'aucun'),
   'tous=' || coalesce((select string_agg(n.nspname::text || '.' || t.typname::text, ',' order by u.rg) from unnest(p.proallargtypes) with ordinality u(ty, rg) join pg_type t on t.oid = u.ty join pg_namespace n on n.oid = t.typnamespace), 'aucun'),
   'modes=' || coalesce(array_to_string(p.proargmodes, ','), 'aucun')) as o_sig,
  concat_ws(' ',
   'n=' || p.pronargdefaults,
   'noeuds=' || coalesce((select string_agg(r.x[1], ',' order by r.rg) from regexp_matches(p.proargdefaults::text, '[{]([A-Z0-9_]+)', 'g') with ordinality r(x, rg)), 'aucun'),
   'types=' || coalesce((select string_agg(n.nspname::text || '.' || t.typname::text, ',' order by r.rg) from regexp_matches(p.proargdefaults::text, ':consttype ([0-9]+)', 'g') with ordinality r(x, rg) join pg_type t on t.oid = r.x[1]::oid join pg_namespace n on n.oid = t.typnamespace), 'aucun'),
   'nuls=' || coalesce((select string_agg(r.x[1], ',' order by r.rg) from regexp_matches(p.proargdefaults::text, ':constisnull (true|false)', 'g') with ordinality r(x, rg)), 'aucun')) as o_def,
  'rendu_arguments=' || pg_get_function_arguments(p.oid) as d_def,
  concat_ws(' ',
   'type=' || (select n.nspname::text || '.' || t.typname::text from pg_type t join pg_namespace n on n.oid = t.typnamespace where t.oid = p.prorettype),
   'ensemble=' || p.proretset::text,
   'colonnes=' || coalesce((select string_agg(p.proargnames[u.rg::int] || ':' || n.nspname::text || '.' || t.typname::text, ',' order by u.rg) from unnest(p.proallargtypes) with ordinality u(ty, rg) join pg_type t on t.oid = u.ty join pg_namespace n on n.oid = t.typnamespace where p.proargmodes[u.rg::int]::text = 't'), 'aucun')) as o_ret,
  concat_ws(' ',
   'genre=' || p.prokind::text,
   'langage=' || (select l.lanname::text from pg_language l where l.oid = p.prolang),
   'volatilite=' || p.provolatile::text,
   'strict=' || p.proisstrict::text,
   'secdef=' || p.prosecdef::text,
   'leakproof=' || p.proleakproof::text,
   'parallele=' || p.proparallel::text,
   'cout=' || p.procost::text,
   'lignes=' || p.prorows::text,
   'support=' || p.prosupport::oid::text,
   'transforms=' || coalesce(array_to_string(p.protrftypes::oid[], ','), 'aucun'),
   'config=' || coalesce(array_to_string(p.proconfig, ';'), 'aucun'),
   'binaire=' || coalesce(p.probin, 'aucun'),
   'corps_sql=' || coalesce(left(p.prosqlbody::text, 20), 'aucun'),
   'proprietaire=' || pg_get_userbyid(p.proowner)::text) as o_attr
 from pg_proc p
 where p.pronamespace = 'public'::regnamespace and p.proname::text = any (array['kg_niveau','kg_classer_exercices','kg_consulter','kg_marquer_doublon','kg_controle_plafond','kg_journaliser']::text[])
),
lignes as (
 select v.controle, v.attendu, v.obtenu, v.diagnostic
 from att a
 left join obt o on o.nom = a.nom
 cross join lateral (values
  (a.nom || ' : 1 surcharges', 'public=1 tous_schemas=1',
   (select 'public=' || count(*) filter (where p.pronamespace = 'public'::regnamespace) || ' tous_schemas=' || count(*) from pg_proc p where p.proname::text = a.nom),
   (select 'schemas=' || coalesce(string_agg(p.pronamespace::regnamespace::text, ',' order by p.oid), 'aucun') from pg_proc p where p.proname::text = a.nom)),
  (a.nom || ' : 2 corps prosrc', a.a_corps, coalesce(o.o_corps, 'ABSENTE'),
   concat_ws(' ',
    'forme=' || coalesce(
      (select 'LF_EXACT' where o.sha = a.sha),
      (select 'CRLF_UNIFORME' where o.sha = a.sha_crlf),
      (select 'CR_AUTRE_TEXTE_EGAL_HORS_CR' where o.sha_sans_cr = a.sha),
      (select 'ABSENTE' where o.nom is null),
      'TEXTE_DIFFERENT'),
    'md5_sans_cr=' || coalesce(o.md5_sans_cr, 'aucun'),
    'premiere_ligne_differente_hors_cr=' || coalesce((
      select min(coalesce(e.rg, g.rg))::text
      from unnest(string_to_array(a.md5_lignes, ',')) with ordinality e(h, rg)
      full join unnest(string_to_array(o.texte_sans_cr, chr(10))) with ordinality g(t, rg) on g.rg = e.rg
      where o.nom is not null and e.h is distinct from left(md5(g.t), 8)), 'aucune'),
    'rendu_definition=' || coalesce(
      (select 'EGAL_AU_DECLARE' where o.def = a.md5_def),
      (select 'EGAL_AU_DECLARE_HORS_CR' where o.def_sans_cr = a.md5_def),
      'DIFFERENT'),
    'md5_definition=' || coalesce(o.def, 'aucun'))),
  (a.nom || ' : 3 signature', a.a_sig, coalesce(o.o_sig, 'ABSENTE'), ''),
  (a.nom || ' : 4 valeurs par defaut', a.a_def, coalesce(o.o_def, 'ABSENTE'), coalesce(o.d_def, '')),
  (a.nom || ' : 5 retour', a.a_ret, coalesce(o.o_ret, 'ABSENTE'), ''),
  (a.nom || ' : 6 attributs', a.a_attr, coalesce(o.o_attr, 'ABSENTE'), '')
 ) v(controle, attendu, obtenu, diagnostic)
 union all
 select 'ensemble : fonctions kg_* dans public', '6',
  (select count(*)::text from pg_proc p where p.pronamespace = 'public'::regnamespace and starts_with(p.proname::text, 'kg_')),
  (select coalesce(string_agg(p.proname::text, ',' order by p.proname::text), 'aucune') from pg_proc p where p.pronamespace = 'public'::regnamespace and starts_with(p.proname::text, 'kg_'))
 union all
 select 'ensemble : fonctions kg_* hors public', '0',
  (select count(*)::text from pg_proc p where p.pronamespace <> 'public'::regnamespace and starts_with(p.proname::text, 'kg_')),
  (select coalesce(string_agg(p.pronamespace::regnamespace::text || '.' || p.proname::text, ',' order by p.oid), 'aucune') from pg_proc p where p.pronamespace <> 'public'::regnamespace and starts_with(p.proname::text, 'kg_'))
 union all
 select 'ensemble : fonctions kg_* SECURITY DEFINER', '0',
  (select count(*)::text from pg_proc p where starts_with(p.proname::text, 'kg_') and p.prosecdef),
  ''
),
juge as (
 select controle, (obtenu is not distinct from attendu) as conforme, attendu, obtenu, diagnostic from lignes
)
select controle, conforme, attendu, obtenu, diagnostic from (
 select 0 as tri, 'BILAN' as controle,
  (count(*) = 39 and count(*) filter (where conforme) = 39) as conforme,
  'lignes=39 conformes=39' as attendu,
  'lignes=' || count(*) || ' conformes=' || count(*) filter (where conforme) as obtenu,
  'serveur=' || current_setting('server_version_num') || ' encodage=' || current_setting('server_encoding') as diagnostic
 from juge
 union all
 select 1, controle, conforme, attendu, obtenu, diagnostic from juge
) s
order by tri, conforme, controle;
