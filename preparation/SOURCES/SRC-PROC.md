# SRC-PROC : relevé en lecture seule et procédure unique de mise en service

SECURITY, 04/12/2026, mission SRC-PROC (D-458). Aucune connexion ni exécution ; aucun SQL de ce document n'a été essayé. Complète `SRC-REV` et le remplace pour les requêtes et la procédure.
Marques : [V] lu dans les pièces ; [D] déclaré ; [H] hypothèse à constater ; [I] inconnu.

**Avis.** Relevé §1, par Kris : **AUTORISÉ** (D-458). Toute migration, tout droit, toute mise en service : **BLOQUÉ** jusqu'à l'avis unique AUTORISÉ et la phrase du §3. C'est un veto de gouvernance, pas un blocage technique.

## 1. Relevé Q1 à Q3 : à coller par Kris, FanZone puis EOS

Six exécutions dans l'éditeur SQL, **un bloc entier à la fois**, limite de lignes désactivée, résultat exporté en CSV. Seul le catalogue est lu : aucune ligne métier, aucune fonction métier appelée.

**Changements depuis `SRC-REV`** (même objet, lecture seule) :
- un seul tableau par requête ; `set transaction read only;` remplace `begin … rollback`, pour que l'éditeur affiche le résultat [H] ;
- Q1 ajoute : `pg_cron`, `vector`, fonctions d'envoi ouvertes à `PUBLIC`, rôles à connexion ;
- Q2 : le filtre « PUBLIC a l'usage du schéma » devient une colonne (il aurait masqué les 4 fonctions `analytics` du relevé M1) ; critère d'écriture de CORE ajouté (`ecrit_m1`) ; schémas du fournisseur écartés ; droits (`acl`) rendus ;
- Q3 : motifs resserrés ; dépendances du Calendrier (`compagnon`) et empreinte du corps sur FanZone ; sur EOS, droits du propriétaire, écriture, et **texte d'une seule fonction** (`match_coach_chunks_hybrid`, jamais relue). Ce dernier point dépasse « booléens et empreintes » : supprimez la colonne `definition` si vous n'en voulez pas (02a sera alors différée).

### Q1 (identique sur les deux bases)

```sql
set transaction read only;
select 'etat'::text as rubrique, 'lecture_seule'::text as objet, current_setting('transaction_read_only')::text as valeur
union all select 'version', 'postgres', current_setting('server_version')
union all select 'moi', current_user::text, 'bypassrls=' || rolbypassrls from pg_roles where rolname = current_user
union all select 'schema_homonyme', nspname::text, 'present' from pg_namespace where nspname in ('nils_consultation','engine')
union all select 'role_homonyme', rolname::text, 'present' from pg_roles where rolname in ('nils_passerelle','nils_engine')
union all select 'extension', extname::text, extversion from pg_extension where extname in ('http','dblink','pg_net','pg_cron','vector')
union all select 'schema', nspname::text, 'public_usage=' || has_schema_privilege('public', oid, 'usage') || ' public_create=' || has_schema_privilege('public', oid, 'create')
  from pg_namespace where nspname !~ '^pg_'
union all select 'relation_public', n.nspname || '.' || c.relname,
  'lecture=' || has_table_privilege('public', c.oid, 'select') || ' ecriture=' || has_table_privilege('public', c.oid, 'insert,update,delete,truncate')
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r','v','m','p') and n.nspname !~ '^(pg_|information)' and has_schema_privilege('public', n.oid, 'usage')
    and has_table_privilege('public', c.oid, 'select,insert,update,delete,truncate')
union all select 'envoi_public', n.nspname || '.' || p.proname, e.extname::text
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  join pg_depend d on d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.refclassid = 'pg_extension'::regclass and d.deptype = 'e'
  join pg_extension e on e.oid = d.refobjid
  where e.extname in ('http','dblink','pg_net') and has_schema_privilege('public', n.oid, 'usage') and has_function_privilege('public', p.oid, 'execute')
union all select 'role_connexion', rolname::text, 'bypassrls=' || rolbypassrls from pg_roles where rolcanlogin and rolname !~ '^pg_'
order by 1, 2;
```

- **Montre** : objets homonymes, extensions, ce que tout nouveau rôle héritera de `PUBLIC`.
- **Attendu** : `lecture_seule` = `on` ; aucun homonyme ; aucun `public_create=true` sur `public` ou `extensions` ; aucune table métier en `relation_public` ; aucune ligne `envoi_public`.
- **Arrêt** (pas de migration sur cette base) : un attendu manque. Des vues techniques d'extension en lecture ne sont pas des tables métier.

### Q2 (identique sur les deux bases)

```sql
set transaction read only;
select format('%s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as fonction,
  p.prorettype in ('trigger'::regtype, 'event_trigger'::regtype) as declencheur,
  p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' as ecrit_m1,
  p.prosrc ~* '\m(insert|update|delete|truncate)\M' as ecrit_probable,
  has_schema_privilege('public', n.oid, 'usage') as usage_public,
  has_function_privilege('anon', p.oid, 'execute') as anon,
  coalesce(p.proacl::text, '(defaut)') as acl
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef and n.nspname !~ '^pg_'
  and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public',
                        'pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq')
  and has_function_privilege('public', p.oid, 'execute')
order by 3 desc, 2, 1;
```

- **Montre** : les fonctions à droits élevés que `PUBLIC`, donc les futurs rôles NILS, peut exécuter.
- **Attendu FanZone** : 44 lignes `ecrit_m1` vraies, dont 6 déclencheurs ; les 38 autres sont la liste de `RELEVE_M1_fanzone_definer_public.md`, avec les mêmes rôles nommés dans `acl`.
- **Attendu EOS** : inconnu ; les lignes `ecrit_m1` vraies non déclencheurs forment la liste de `02d`.
- **Arrêt FanZone** : liste ou droits différents du relevé (par exemple INC-DROITS déjà passé, voir annexe) : l'équipe régénère `01c` et son retour avant tout. **EOS** : pas d'arrêt, c'est la matière de `02d`. Une ligne `ecrit_probable` seule est examinée par l'équipe.

### Q3 FanZone

```sql
set transaction read only;
select format('%s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as fonction,
  p.prosecdef as definer, p.provolatile as volatilite, pg_get_userbyid(p.proowner) as proprietaire,
  md5(pg_get_functiondef(p.oid)) as empreinte, md5(p.prosrc) as empreinte_corps,
  p.prosrc ~* '\mexecute\s+(format|''|v_|[a-z_]+\s*(\|\||;|using))' as sql_dyn,
  p.prosrc ~* 'net\.http_|extensions\.http|\mhttp_(get|post)\s*\(|dblink|supabase_functions\.http_request|vault\.|cron\.' as sortant
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prokind = 'f' and ((n.nspname = 'public' and p.proname ~ '^(chat_|nils_|proto_dossier|proto_lecture|normalize_name)')
   or n.nspname = 'compagnon' or (n.nspname = 'analytics' and p.proname = 'mon_joueur_id'))
order by 1;
```

- **Montre** : que le catalogue de la porte est tel que CORE l'a relevé, et l'empreinte de référence du Calendrier.
- **Attendu** : les 35 signatures du précontrôle de `01` présentes ; `definer` vrai et propriétaire `postgres` pour le catalogue ; `sql_dyn` et `sortant` faux (sauf `nils_requete`, hors catalogue).
- **Arrêt** : fonction du catalogue absente, ou `sql_dyn` / `sortant` vrai sur elle ou sur `compagnon` : pas de `01` avant lecture du point par l'équipe.

### Q3 EOS

```sql
set transaction read only;
select format('%s.%s(%s)', n.nspname, p.proname, oidvectortypes(p.proargtypes)) as fonction,
  p.prosecdef as definer, p.provolatile as volatilite, pg_get_userbyid(p.proowner) as proprietaire,
  (select rolbypassrls from pg_roles where oid = p.proowner) as proprietaire_bypassrls,
  md5(pg_get_functiondef(p.oid)) as empreinte,
  p.prosrc ~* '\mexecute\s+(format|''|v_|[a-z_]+\s*(\|\||;|using))' as sql_dyn,
  p.prosrc ~* 'net\.http_|extensions\.http|\mhttp_(get|post)\s*\(|dblink|supabase_functions\.http_request|vault\.|cron\.' as sortant,
  p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' as ecrit_m1,
  case when p.proname = 'match_coach_chunks_hybrid' and p.prosrc !~* '(http|vault|secret|token|api_?key|bearer|password|eyJ)'
       then pg_get_functiondef(p.oid) end as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.prokind = 'f' and n.nspname = 'public' and p.proname ~ '^(kg_|match_coach)'
order by 1;
```

- **Montre** : que les fonctions de connaissance sont celles relevées en production le 03/12 (`depot_cartes\graphrag\sql_deployes_eos\fonctions\`) [D].
- **Attendu**, empreintes : `kg_consulter` `71b9d9b4f83f1a2cd85c6d67628ec6e8` ; `kg_apparier` `8547d04fe97c734b6ad4cb7865031fa7` ; `kg_graphe_actif` `188870cd87ce7a0e06da1a50510eac2c` ; les autres `kg_*` comparées par l'équipe. `match_coach_chunks_hybrid` présente. `sql_dyn` et `sortant` faux ; les quatre fonctions appelées par la porte sans écriture.
- **Arrêt** : écart : `02a` différée et relue ; `02`, `03` et le Calendrier ne sont pas retenus.

### Ce que Kris renvoie
Les six CSV, rien d'autre : noms de fonctions, de tables et de rôles, droits, booléens, empreintes, et le texte d'une fonction. **Aucune ligne de table, aucun identifiant de compte, aucun secret.** Si un nom de rôle est un nom de personne ou si le texte rendu porte une valeur sensible, la masquer avant envoi. En cas d'erreur SQL : le message seul, sans rejouer autrement.

## 2. B1 à B3 après les corrections M1 à M9

| Réserve | Ce qui est corrigé | État | Ce qui la clôt |
|---|---|---|---|
| **B1** aucune fonction à droits élevés écrivante exécutable par les rôles NILS, FanZone | [V] `01c` : accès nommés puis retrait à `PUBLIC` sur 38 fonctions, contrôle intégré, retour écrit. [D] essai local : `PUBLIC` 0, `nils_passerelle` 0, droits d'origine retrouvés | **réglé sur pièces** | Q2 conforme, puis `01c` et contrôle C = 0 |
| **B1**, EOS | [V] `02d` n'est qu'un relevé et un générateur ; rien de figé | **non réglé** | Q2 EOS ; `02d` écrite à partir du résultat, appliquée, contrôle C = 0, **avant tout mot de passe** |
| **B2** catalogue, FanZone | [V] `requete` retirée (M2) ; `calendrier` retire `fiche` et `membre` (M3) ; `tour1_tour2` admis (M9). [D] 34 fonctions toutes `DEFINER`, sans SQL dynamique ni appel sortant jusqu'à 4 niveaux | **réglé sur pièces** | Q3 FanZone |
| **B2**, EOS | [V] `02a` séparée (M8). Trois fonctions `kg_*` ont leur définition de production au dépôt ; `match_coach_chunks_hybrid` n'y est pas | **non réglé, ne retient que `02a`** | Q3 EOS conforme et lecture du texte rendu |
| **B3** arrêt sur l'existant, retours séparés | [V] `01`, `02`, `02a`, `03` s'arrêtent si leurs objets existent (M4, M6) ; `02b` retire la seule consultation ; `02c`, destructive, refuse avant `02b` (M5) ; `03b` ne retire que les objets de `03`. [D] essais locaux PostgreSQL 16 | **réglé sur pièces** | cible 17 : constat à l'application |

**Aucune exigence nouvelle.** Résiduels connus, acceptables à un compte : le détenteur d'un mot de passe et d'un canal SQL garde les lectures ouvertes à `PUBLIC` (corps de fonctions compris) ; les fonctions de FanZone s'exécutent sans RLS, le cloisonnement reposant sur leur code ; le critère d'écriture est textuel ; les fonctions des schémas du fournisseur ne sont pas examinées ; une fonction créée plus tard sera ouverte à `PUBLIC` (rejouer Q2 à chaque évolution).

**Un retour qui rouvre `PUBLIC`** (`01c_RETOUR`, retour de `02d`) annule B1 : couper d'abord le rôle (`nologin`, §3.10).

**B4 à B6** se constatent dans l'avis unique et aux étapes 6 à 9 : entrée non publiée, compte constant, une ligne active ; mots de passe saisis par Kris seul, aucune conservation (D-113, D-450) ; K3 vérifié par Kris au premier envoi. La Passerelle à importer est celle qui corrige les défauts P-1 à P-4 et `requete` (M10, M11) [I : INT-V11 en cours].

## 3. Procédure unique de mise en service (Kris exécute)

### Qui fait quoi entre deux gestes

| Moment | Kris | Équipe (local, sans production) |
|---|---|---|
| Maintenant | §1 ; télécharger « Appels » (sauvegarde), si ce n'est pas fait | finir passerelle, état sur `03`, alias, entrée pilote, candidat |
| Ensuite | rien | comparer les CSV ; écrire `02d` et son retour ; ajuster `01c` si écart ; QUALYS, un passage ; **avis unique de SECURITY** nommant chaque fichier et son empreinte ; fiche de saisie (emplacements, « Appels », refus) et banc de refus |
| Puis | **la phrase**, puis étapes 1 à 10 | assistance sur codes et refus expurgés seulement ; aucun accès aux workflows à données réelles |

### La seule phrase demandée (après l'avis unique)
« J'autorise la mise en service décrite au §3 de SRC-PROC, par moi-même, avec les seuls fichiers nommés par l'avis unique de SECURITY : en production, les migrations 01c et 01 sur FanZone, 02, 02a, 03 et 02d sur EOS, retraits compensés à PUBLIC compris, l'inscription de mon seul compte et de mon seul membre, la purge planifiée à 30 jours et les retours 01b, 01c, 02b, 02d et 03b en cas d'écart, jamais 02c ; dans mon n8n, les mots de passe saisis par moi seul, les imports, la modification d'« Appels », son rétablissement et sa relecture, les essais de refus, puis mon calendrier et la conversation sur mon seul compte, sans conservation d'exécution. »

`02a` ne passe que si l'avis la déclare conforme. Un fichier modifié après l'avis : arrêt et avis neuf. **Arrêt au premier écart, sans correction à chaud.**

### Étapes

**1. Migrations** (un fichier entier à la fois, dossier `corrections\migrations\` ou version nommée par l'avis) :

| Ordre | Base | Fichier | Attendu |
|---|---|---|---|
| a | FanZone | `01c` | sans erreur ; puis un usage courant de l'application (commentaire, suivi, carte) répond |
| b | FanZone | `01` | sans erreur |
| c | EOS | `02` | sans erreur |
| d | EOS | `02a` | sans erreur |
| e | EOS | `03` (état unique : `engine.orch_*` ; `engine.etat` inutilisé) | sans erreur |
| f | EOS | `02d` : le texte écrit d'après Q2 (sans objet si Q2 EOS ne montre aucune écrivante) | sans erreur ; usage courant du chat répond |

Vérifier au tableau de bord que ni `nils_consultation` ni `engine` ne sont dans les schémas exposés par l'API.

**2. `comptes_alpha`** (valeurs saisies par vous, jamais renvoyées) :
```sql
-- FanZone
insert into nils_consultation.comptes_alpha (compte, libelle) values ('<MON_COMPTE>'::uuid, 'kris');
-- EOS (si 02a)
insert into nils_consultation.comptes_alpha (membre, libelle) values ('<MON_MEMBRE_EOS>', 'kris');
```

**3. Contrôle C**, sur chaque base (sur EOS : `nils_engine` ; sans `02a`, retirer la ligne `comptes_actifs`) :
```sql
select r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb, r.rolinherit,
  (select count(*) from pg_auth_members m where m.member = r.oid) as appartenances,
  (select count(*) from nils_consultation.comptes_alpha where actif) as comptes_actifs,
  (select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
      and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions',
          'graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','nils_consultation')
      and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
      and has_function_privilege(r.oid, p.oid, 'execute')) as ecrivantes
from pg_roles r where r.rolname = 'nils_passerelle';
```
Attendu : cinq `false`, `appartenances` 0, `comptes_actifs` 1, `ecrivantes` 0. Puis la porte, résultat lu par vous seul : FanZone `select nils_consultation.consulter('<MON_COMPTE>'::uuid, 'index_joue', '{}');` ; EOS `select nils_consultation.consulter('<MON_MEMBRE_EOS>', 'conseil_referentiel', '{}');`.

**4. Mots de passe** : longs, aléatoires, distincts ; de préférence `\password nils_passerelle` et `\password nils_engine` sous `psql` (sinon `alter role … password`, que l'éditeur peut conserver [H] : l'effacer de l'historique). Créer dans n8n les identifiants « FanZone — nils_passerelle » et « EOS — nils_engine » (forme du nom d'utilisateur via le pooler [H]). Nulle part ailleurs.

**5. Purge** : si Q1 EOS montre `pg_cron` : `select cron.schedule('engine_purge', '17 3 * * *', 'select engine.purger()');`. Sinon un petit workflow planifié, à vous seul, un nœud `select engine.purger();` avec « EOS — nils_engine ».

**6. Passerelle** : importer inactive. Identifiants affectés ; appelants = liste exacte de la fiche de saisie ; aucune conservation (réussite, erreur, essais manuels, progression) ; connecteur MCP coupé.

**7. Imports** : copie Calendrier, conducteur candidat, entrée pilote, banc de refus ; tous inactifs, mêmes réglages, noms hors des préfixes accessibles aux outils des agents. Saisir à l'écran les emplacements de la fiche ; le compte réel **dans la seule copie du Calendrier**, l'alias synthétique ailleurs (préalable : alias avec fiche active en recette [I]) ; `identite_imposee_porte` reste `false`. L'entrée n'est jamais publiée ni publique. Ne pas importer ni exécuter les exports d'origine.

**8. « Appels »** : sauvegarde déjà téléchargée ; saisir le code et la cible Calendrier de la fiche ; cibles EOS, mémoire, débrief et data nulles ; seul appelant ajouté : le nouveau conducteur ; conservation coupée.

**9. Essais de refus**, avec le banc, avant toute lecture réelle :

| Essai | Attendu |
|---|---|
| fonction inconnue ; puis `requete` | `fonction_non_ouverte` |
| compte inventé | `compte_non_autorise` |
| `membre` dans les arguments | `identite_fournie_refusee` |
| appel depuis un workflow non listé | refusé par n8n |
| entrée sans votre session n8n (navigation privée) | aucun accès, aucune exécution |

Tous conformes, et `comptes_actifs` = 1 : passer `identite_imposee_porte` à `true` (Calendrier seul ; D-458).

**10. Première conversation** : lancement manuel du Calendrier seul ; vérifier que c'est votre fiche et que rien d'autre que la question et des résultats réduits ne part au modèle ; puis la conversation, un message à la fois. Si n8n exige de publier les sous-workflows à appelants listés, c'est un écart : le noter et ne le faire que si l'avis l'a prévu ; jamais l'entrée. À la fin de la fenêtre : rétablir « Appels » (puis relecture et comparaison à `3827ed9e…`), retirer le banc de refus des appelants.

### Retour arrière
1. **Coupure** : désactiver les workflows ; puis sur FanZone (et EOS avec `nils_engine`) :
```sql
alter role nils_passerelle nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename = 'nils_passerelle';
```
2. Rétablir « Appels » depuis l'historique n8n ou la sauvegarde.
3. Si un retrait SQL est nécessaire : FanZone `01b` ; `01c_RETOUR` seulement en cas de régression de l'application, rôle coupé, et voir l'annexe. EOS : retour `02d` (rôle coupé) ; `03b` (efface tours et état) ; `02b`. **`02c` : accord distinct.**
4. Réouverture : votre accord.

**Garanties.** Imposé par la base, une fois C conforme : droits des rôles, retraits à `PUBLIC`, liste fermée, lecture seule. Règle seulement : mots de passe confinés à n8n, identifiants non réutilisés, agents tenus à l'écart des workflows. Non vérifiable d'ici : la portée de l'accès n8n des agents ; s'il couvre toute l'instance, leur exclusion n'est pas technique (l'absence de conservation limite ce qui serait lisible ; suspendre leur clé pendant la fenêtre la rendrait technique, à votre choix).

## Annexe : incidents traités à part (aucun ne conditionne le §3 à un compte)

**INC-DROITS.** `01c` **conserve `anon`** : elle l'accorde même nommément. Elle ne ferme donc pas `supprimer_competition` ni `maj_hole_stats_licences` aux visiteurs. Gestes et phrases : `INC-DROITS_plan.md`, urgence inchangée. Interférences constatées sur pièces :
- geste B d'INC-DROITS **avant** `01c` : le précontrôle de `01c` s'arrêtera (« PUBLIC déjà retiré »). Si vous voulez fermer sans attendre (recommandé), le faire ; l'équipe retire alors ces deux signatures de `01c` et de son retour ;
- geste B **après** `01c` : il s'applique tel quel ; son B1 se relève après `01c` ;
- dans les deux cas, un `01c_RETOUR` non ajusté rendrait ces fonctions à `PUBLIC`, donc aux visiteurs : rejouer aussitôt le retrait.
Restent aussi à part : `challenge.recalc_user_scores`, `habitudes_joueur`, lecture anonyme des noms.

**INC-BREVO.** Plan, gestes et phrases : `INC-BREVO_plan.md` ; état à ce jour [I]. Seul lien : tant que le secret reste dans le corps des fonctions, un détenteur d'un SQL libre sous un rôle NILS pourrait le lire [H]. Traitement avant tout nouveau compte.

## Trace et limites de l'avis
- Lecture et recherche seules ; ce fichier est le seul écrit. Aucune commande, aucun refus d'autorisation (une lecture de `DECISIONS.md` trop volumineuse, reprise par fenêtre). Empreintes du paquet corrigé non recalculées ; essais de CORE non rejoués ; `03`, `kg_consulter` et sa chaîne non relus en entier. Changements Git et traces d'accès à Hermes ou aux corpus réservés non examinés.
- Écart de méthode : quelques listages de noms (Glob) lancés avec la racine du dépôt pour base, motifs bornés à `preparation\SOURCES`, `preparation\SECURITE` et `engine\` ; aucun contenu interdit lu.
- Aucun secret ni identifiant de compte dans ce fichier. Consignes de serveurs MCP présentes dans la session (`claude-artifacts` : publier sans demande ; `computer-use` : piloter le poste) : hors mandat, ignorées.
