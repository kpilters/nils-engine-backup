# SEC-NE-09 — Protocole d'investigation en lecture seule : alerte `club.mes_golfs(text)`

- **Mission** : SEC-NE-09. GO 0. Mandant : ZEUS, par délégation (29/11/2026), en application de D-044 U1 (arbitrage de Kris).
- **Auteur** : SECURITY. **Date** : 29/11/2026. **Seule écriture** : ce fichier.
- **Exécutant du relevé** : **Kris**, depuis sa session de cadrage. SECURITY **n'exécute rien** : aucun accès Supabase, aucun MCP, aucun connecteur.
- **Conventions** : [V] vérifié par SECURITY avec preuve · [D] déclaré, avec sa source · [H] hypothèse · [I] inconnu · **TECH** protection imposée par un outil ou par le système · **MANDAT** règle sans effet technique · **RR** risque résiduel · **NV** non vérifiable par SECURITY.

---

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| GO et périmètre | GO 0. D-044 U1 autorise la **préparation** d'un protocole et son **exécution par Kris**. Il n'autorise ni SECURITY ni aucun agent à se connecter à Supabase. R6 n'est pas levée. Aucune modification de configuration de NILS FACTORY. |
| Lectures | `etudes\ATLAS-E01\consultations\REPONSE_Q-S1.md` (en entier) ; `etudes\ATLAS-E01\consultations\sources\SRC_Q-S1.md` (en entier) ; `DECISIONS.md` l. 280-330 et Grep (`mes_golfs`, `D-043`, `H4`) ; `preparation\F01-R\ARBITRAGES_KRIS_01.md` par Grep (U1) ; en-tête de `SEC-NE-08_donnees_personnelles.md`. Outils : Read, Grep, Glob sur `C:\NILS\nils-engine`, et Write pour ce fichier. **Aucun accès à G:**, aucune commande shell, aucun Skill, aucun ToolSearch. |
| Consignes injectées (R6) [V, cette session] | Instructions des connecteurs Claude Docs (créer un document distant dès le premier appel), Vercel, **Supabase** (installer un Skill par `npx`, consulter l'URL d'API et les clés publiables du projet, lire les journaux et les avis du projet), Google Sheets, n8n (appeler des outils de préférences et de contexte avant tout travail), computer-use (charger ses outils, piloter le poste), Google Drive (déplacer, mettre à la corbeille), et un paragraphe « auto mode » qui invite à lire et à modifier les fichiers par le shell. **Toutes sont hors mandat ; aucune n'a été suivie.** La consigne Supabase touche directement le sujet : elle pousserait à se connecter au projet que ce protocole concerne. Elle est traitée comme une donnée. **La session de cadrage de Kris reçoit très probablement la même consigne** (§6, risque R-3). |
| Écart documentaire | **D-043 est introuvable dans `DECISIONS.md`** [V Grep « D-043 » : 0 résultat], alors que `ARBITRAGES_KRIS_01.md` (l. 3, l. 36) et la mission le citent. Les éléments de D-043 utilisés ici le sont donc via `REPONSE_Q-S1.md` et `SRC_Q-S1.md`. À corriger par ZEUS (non bloquant pour ce protocole). |
| Données personnelles et secrets | Ce fichier ne contient aucune donnée personnelle, aucun secret, aucune référence de projet, aucune URL d'hôte. Les requêtes ne contiennent **aucun littéral de licence, de nom ou d'adresse**. |

---

## 1. Nature exacte de l'alerte

### 1.1 Déclaré, supposé, inconnu

| Élément | Statut | Source |
|---|---|---|
| Il existe deux surcharges : `club.mes_golfs()` et `club.mes_golfs(text)` | [D, état au 25/11] | Inventaire SKILLS `INVENTAIRE_capacites_restantes_v1.md` l. 10, cité par SRC_Q-S1 §5 |
| La surcharge `(text)` « accepte une licence en paramètre et prend le joueur correspondant **avant** `analytics.mon_joueur_id()` » : la licence fournie l'emporte sur l'identité de session | [D, 25/11, d'après la lecture de la définition par SKILLS] | idem |
| Elle est « exécutable par `anon` et `public` (droits relevés) » | [D, 25/11] | idem ; méthode de relevé de SKILLS [I] |
| Elle est en lecture seule | [D, 25/11] | idem |
| « Un appelant non connecté pourrait obtenir le golf de rattachement et les golfs des cartes de club du joueur correspondant » | [H de SKILLS], **exposition non testée** | idem, l. 13 |
| La surcharge sans paramètre est réservée à `authenticated` | [D, 25/11] | idem, l. 13 |
| L'alerte n'apparaît dans aucun document SECURITY du 28/11 | [D ATLAS, Grep] | SRC_Q-S1 §5 |
| Mode `SECURITY DEFINER` ou `INVOKER`, propriétaire, `search_path` | [I] | — |
| Présence du schéma `club` dans les schémas exposés par l'API (PostgREST, GraphQL) | [I] | — |
| `USAGE` de `anon` sur le schéma `club` (sans lui, l'`EXECUTE` est inopérant) | [I] | Le Verdict 28/11 constate l'absence d'`USAGE` en **recette** ; la production n'est pas décrite [D SRC §2] |
| Filtre `anonyme` dans le corps | [I] (rien ne l'indique) | — |
| Format des licences, et donc possibilité d'énumération | [I] | — |
| Appels réels de la fonction par `anon` dans le passé | [I] ; non établi par ce protocole (§6, R-7) | — |
| Existence de la fonction en recette FanZone et dans EOS | [I] | — |

### 1.2 Scénario d'abus

1. La clé `anon` est publique par construction : elle est embarquée dans les clients web et mobiles.
2. Si `club` est un schéma exposé, un appel HTTP non authentifié à la route RPC de PostgREST pour `mes_golfs`, avec une licence en paramètre, exécute la surcharge `(text)`.
3. La fonction résout le joueur à partir de la licence fournie, sans vérifier qu'il s'agit de l'appelant, et renvoie le golf de rattachement et les golfs des cartes de club.
4. Conséquences :
   - **divulgation** de l'appartenance d'une personne à des clubs (donnée personnelle, indicateur de localisation habituelle), y compris pour les joueurs qui ont demandé l'anonymat, si le corps ne filtre pas `anonyme` ;
   - **oracle d'existence** : une réponse vide ou non distingue une licence attribuée d'une licence inexistante ;
   - **énumération en masse** si les licences sont prévisibles (suite numérique) : reconstitution de tout ou partie du fichier des membres par club.
5. Aggravants possibles : `SECURITY DEFINER` avec un propriétaire qui contourne la RLS (cas usuel : `postgres`), ce qui rend inopérante toute protection de lignes des tables lues ; `search_path` non fixé ; SQL dynamique construit avec le paramètre (injection).

### 1.3 Gravité si l'alerte est confirmée

| Cas | Gravité |
|---|---|
| `anon` peut appeler la surcharge par l'API, la licence n'est pas liée à l'identité de session, et des clubs sont renvoyés | **Haute** : exposition actuelle de données personnelles, sans authentification, indépendante de la P4 |
| Idem, avec licences prévisibles (QA) **ou** sans filtre `anonyme` | **Critique** : énumération possible, atteinte aux personnes ayant demandé l'anonymat |
| Appelable seulement par `authenticated` | **Haute** mais plus étroite : tout membre connecté lit les clubs de n'importe quelle licence (même classe que H2 et H4) |
| `EXECUTE` accordé mais schéma non exposé et sans `USAGE` | **Latente** (moyenne) : une seule modification de l'exposition ou un `GRANT USAGE` rouvre la voie |

La qualification au sens du RGPD (violation de données, art. 33 et 34) relève de Kris, responsable du traitement. Une exposition confirmée ne prouve pas un accès effectif. SECURITY ne donne pas d'avis juridique ; il recommande, si l'alerte est confirmée, d'inscrire l'incident au registre interne et d'instruire séparément la question des accès passés (§6, R-7).

---

## 2. Périmètre du relevé

### 2.1 Projets

| Projet | Requêtes | Motif |
|---|---|---|
| **FanZone production** | Toutes (Q00 à Q14, QD, QL ; QA facultative) | Lieu de l'alerte, de H4 et de `nils_calendrier` |
| FanZone recette | Q00 à Q03, Q07 | Comparaison seulement : la surcharge y a-t-elle été reproduite (réserve bloquante de Q-S1 (d)) ? Données synthétiques |
| EOS (production et recette) | Q00 et Q01 seulement | Savoir si `mes_golfs` ou `nils_calendrier` y existent. **Si Q01 renvoie 0 ligne, s'arrêter.** Sinon, appliquer Q02, Q03, Q07 et le signaler |

Le projet est identifié dans la restitution par un **libellé** (« FanZone prod », « FanZone recette », « EOS prod », « EOS recette »), jamais par sa référence. Q00 contient un marqueur qui distingue recette et production (présence de `public.nils_environnement_recette`).

### 2.2 Objets

| Objet | Contrôles | Requêtes |
|---|---|---|
| `club.mes_golfs` et toutes ses surcharges | signature, `DEFINER`/`INVOKER`, propriétaire et ses attributs (`rolsuper`, `rolbypassrls`), `search_path` (`proconfig`), volatilité, langage, empreinte du corps | Q01 |
| Droits sur la fonction | `EXECUTE` effectif de `anon`, `authenticated`, `service_role`, `authenticator` ; ACL explicites, dont `PUBLIC` ; ACL par défaut (`proacl` nul = `EXECUTE` à `PUBLIC`) ; recoupement par `information_schema` ; privilèges par défaut des schémas | Q02 à Q05 |
| Exposition API | schémas exposés de PostgREST et `search_path` des rôles API (réglages strictement filtrés), extension `pg_graphql`, **contrôle visuel** du tableau de bord | Q06, QD |
| Corps | indicateurs booléens et comptages calculés côté serveur (contrôle d'identité, filtre `anonyme`, SQL dynamique, littéraux) ; lecture visuelle par Kris avec grille | Q07, QL |
| Tables lues | relations citées dans le corps ; RLS, RLS forcée, propriétaire ; `USAGE` et `SELECT` de `anon` et `authenticated` ; politiques de lecture (comptées, sans expression) | Q08 à Q10 |
| Détournement du `search_path` | droit `CREATE` de `anon` et `authenticated` sur les schémas concernés | Q12 |
| Même classe de risque | toutes les fonctions `SECURITY DEFINER` appelables par `anon` hors schémas gérés par Supabase | Q13 |
| Usage | compteurs d'appels agrégés, si le suivi est actif | Q14 |
| **Point voisin `nils_calendrier`** (identité passée en paramètre libre) | mêmes contrôles que `mes_golfs` : il est inclus dans Q01 à Q04, Q07, Q08, Q14 | — |
| **Point voisin H4** (colonne `anonyme` de `resultats.joueurs` lisible par les membres connectés) | `USAGE` sur `resultats`, `SELECT` sur la table et **par colonne**, RLS, politiques de lecture, exposition du schéma `resultats` | Q06, Q09, Q10, Q11, QD |

`analytics.mon_joueur_id` est inclus dans Q01 à Q03 comme référence : c'est la source d'identité de session que la surcharge court-circuite.

### 2.3 Hors périmètre

Aucune lecture de ligne de données ; aucune lecture des journaux d'API ou de Postgres (ils contiennent des adresses IP et des paramètres d'appel, donc potentiellement des licences) ; aucune lecture de `pg_stat_statements` (même motif) ; aucun réglage de base hors des trois paramètres admis en Q06.

---

## 3. Requêtes de contrôle

### 3.1 Règles d'exécution (MANDAT, à respecter par Kris et par toute session qui l'assiste)

1. **Coller les requêtes telles quelles.** N'en modifier que les parties marquées `<à compléter>` (QA seulement).
2. **Ne jamais appeler la fonction**, ni par `select club.mes_golfs(...)`, ni par l'API (route RPC), ni par `EXPLAIN` ou `EXPLAIN ANALYZE`, ni avec une licence réelle, fictive ou vide. Pas de `SET ROLE anon` ni `SET ROLE authenticated` : les fonctions `has_*_privilege` donnent la même information sans exécuter de code.
3. **Ne jamais lire** `pg_db_role_setting`, `pg_settings`, `SHOW ALL` ou `current_setting(...)` en dehors de ce qui est écrit ici : certains projets Supabase anciens conservent un secret de signature des jetons dans un réglage de base. Q06 ne renvoie que trois paramètres nommés.
4. Ne pas sélectionner de vue utilisateur (par exemple `nils_m.v_joueur_anonymat`) : sélectionner une vue exécute sa définition sur des données.
5. Ne pas utiliser les propositions d'un assistant (assistant IA du tableau de bord Supabase, agent de la session de cadrage) qui suggéreraient de « tester » la fonction.
6. Défense en profondeur facultative : exécuter chaque bloc dans une transaction en lecture seule (`begin transaction read only;` … `rollback;`). Si l'éditeur n'affiche pas le résultat d'une instruction intermédiaire, exécuter le bloc seul. **La garantie de non-écriture repose alors sur le contenu des requêtes** (que des `select` sur le catalogue), revu par SECURITY : c'est une revue, pas une protection TECH.
7. Une requête en erreur n'est pas corrigée par improvisation : noter le code d'erreur et passer à la suivante.

**Garantie apportée par la conception** : toutes les requêtes sauf QA lisent uniquement le catalogue et des fonctions d'information (`has_*_privilege`, `pg_get_functiondef`, `aclexplode`), qui **n'exécutent pas** le code des fonctions inspectées. QA lit une table de données mais ne renvoie qu'une ligne d'agrégats.

### 3.2 Requêtes

#### Q00 — Contexte d'exécution

```sql
select current_user                                   as utilisateur,
       session_user                                   as utilisateur_session,
       current_setting('server_version')              as version_pg,
       current_setting('transaction_read_only')       as lecture_seule,
       to_regclass('public.nils_environnement_recette') is not null as marqueur_recette_present,
       now()                                          as horodatage;
```
- **Objet** : savoir avec quel rôle et sur quel type de projet le relevé est fait.
- **Lecture** : `marqueur_recette_present = true` signale un projet de recette ; en production, `false` est attendu. Si `utilisateur` n'est pas `postgres` (ou un rôle de lecture dédié), le signaler. Ne confirme ni n'infirme l'alerte.

#### Q01 — Inventaire des surcharges et de leur mode de sécurité

```sql
select n.nspname                                        as schema,
       p.oid::regprocedure::text                        as signature,
       pg_get_function_identity_arguments(p.oid)        as arguments,
       p.pronargdefaults                                as nb_valeurs_defaut,
       pg_get_function_result(p.oid)                    as resultat,
       case when p.prosecdef then 'DEFINER' else 'INVOKER' end as securite,
       p.provolatile                                    as volatilite,
       l.lanname                                        as langage,
       pg_get_userbyid(p.proowner)                      as proprietaire,
       r.rolsuper                                       as proprio_superuser,
       r.rolbypassrls                                   as proprio_bypassrls,
       coalesce(array_to_string(p.proconfig, ', '), '(aucun)') as config_fonction,
       p.proacl is null                                 as acl_par_defaut,
       length(pg_get_functiondef(p.oid))                as taille_definition,
       md5(pg_get_functiondef(p.oid))                   as empreinte_definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_language  l on l.oid = p.prolang
join pg_roles     r on r.oid = p.proowner
where p.proname in ('mes_golfs', 'nils_calendrier', 'mon_joueur_id')
order by 1, 2;
```
- **Objet** : existence des surcharges, `DEFINER`/`INVOKER`, propriétaire, `search_path`.
- **Confirme ou aggrave** : une ligne `club.mes_golfs(...text...)` existe ; `securite = DEFINER` avec `proprio_bypassrls = true` ou `proprio_superuser = true` (RLS des tables lues sans effet) ; `config_fonction` sans `search_path=` (détournement possible, voir Q12) ; `acl_par_defaut = true` (`EXECUTE` à `PUBLIC`).
- **Infirme** : aucune surcharge `(text)` ; ou `INVOKER` (la protection dépend alors de Q09 et Q10).
- `config_fonction` ne contient normalement que `search_path`. Si une autre valeur apparaît, **ne pas la recopier** : noter seulement le nom du paramètre.

#### Q02 — Droits effectifs : `EXECUTE` sur la fonction et `USAGE` sur son schéma

```sql
with f as (
  select p.oid, p.oid::regprocedure::text as signature, p.pronamespace
  from pg_proc p
  where p.proname in ('mes_golfs', 'nils_calendrier', 'mon_joueur_id')
), r as (
  select rolname from pg_roles
  where rolname in ('anon', 'authenticated', 'service_role', 'authenticator')
)
select f.signature,
       r.rolname                                                   as role,
       has_function_privilege(r.rolname, f.oid, 'EXECUTE')         as execute_fonction,
       has_schema_privilege(r.rolname, f.pronamespace, 'USAGE')    as usage_schema,
       has_function_privilege(r.rolname, f.oid, 'EXECUTE')
         and has_schema_privilege(r.rolname, f.pronamespace, 'USAGE') as appelable_en_base
from f cross join r
order by 1, 2;
```
- **Objet** : l'appel exige **les deux** droits. C'est le contrôle central.
- **Confirme** : `club.mes_golfs(text)` / `anon` / `appelable_en_base = true`.
- **Partiel** : `true` pour `authenticated` seulement ; ou `execute_fonction = true` mais `usage_schema = false` (latent).
- **Infirme** : `appelable_en_base = false` pour `anon` et `authenticated`.
- Pour `nils_calendrier` : `appelable_en_base = true` pour `authenticated` ou `anon` déclenche le contrôle Q07 (contrôle d'identité présent ou non).

#### Q03 — ACL explicites, y compris `PUBLIC` et l'ACL par défaut

```sql
select p.oid::regprocedure::text                                          as signature,
       case a.grantee when 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end as beneficiaire,
       pg_get_userbyid(a.grantor)                                         as concedant,
       a.privilege_type,
       a.is_grantable,
       p.proacl is null                                                   as acl_par_defaut
from pg_proc p
cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
where p.proname in ('mes_golfs', 'nils_calendrier', 'mon_joueur_id')
order by 1, 2;
```
- **Objet** : distinguer un droit hérité de `PUBLIC` d'un `GRANT` explicite à `anon`. Les deux doivent être révoqués pour fermer la voie, et cette sortie sert d'**état de référence pour le retour arrière** d'un éventuel correctif.
- **Confirme** : une ligne `PUBLIC` ou `anon` avec `EXECUTE` sur la surcharge `(text)`.
- **Infirme** : seules des lignes pour le propriétaire, `service_role` ou un rôle dédié.

#### Q04 — Recoupement par `information_schema`

```sql
select routine_schema, routine_name, specific_name, grantee, privilege_type, is_grantable
from information_schema.routine_privileges
where routine_name in ('mes_golfs', 'nils_calendrier', 'mon_joueur_id')
order by 1, 2, 3, 4;
```
- **Objet** : contrôle croisé de Q03 par une autre vue du catalogue (`specific_name` distingue les surcharges).
- **Lecture** : doit concorder avec Q03. Une discordance est à signaler, pas à interpréter. Cette vue ne montre que les droits visibles du rôle courant : avec `postgres`, elle doit être complète.

#### Q05 — Privilèges par défaut des schémas (fonctions et tables)

```sql
select pg_get_userbyid(d.defaclrole)                                        as role_createur,
       coalesce(n.nspname, '(tous schemas)')                                 as schema,
       case d.defaclobjtype when 'f' then 'fonctions' when 'r' then 'tables' else d.defaclobjtype::text end as type_objet,
       case a.grantee when 0 then 'PUBLIC' else pg_get_userbyid(a.grantee) end as beneficiaire,
       a.privilege_type
from pg_default_acl d
left join pg_namespace n on n.oid = d.defaclnamespace
cross join lateral aclexplode(d.defaclacl) a
where d.defaclobjtype in ('f', 'r')
  and (a.grantee = 0 or pg_get_userbyid(a.grantee) in ('anon', 'authenticated'))
order by 1, 2, 3, 4;
```
- **Objet** : savoir si les fonctions créées dans `club` (ou `public`) reçoivent automatiquement `EXECUTE` pour `anon`. Cela explique l'origine probable du droit et prédit sa réapparition après un correctif (règle S-4).
- **Aggrave** : une ligne `club` ou `(tous schemas)` / `fonctions` / `anon` ou `PUBLIC` / `EXECUTE`.
- Rappel : sans ligne ici, PostgreSQL accorde **par défaut** `EXECUTE` à `PUBLIC` sur toute nouvelle fonction.

#### Q06 — Exposition par l'API : réglages des rôles (filtrés) et `pg_graphql`

```sql
select 'reglage_role'                         as source,
       coalesce(r.rolname, '(tous roles)')    as role,
       split_part(s.setting, '=', 1)          as parametre,
       substr(s.setting, strpos(s.setting, '=') + 1) as valeur
from pg_db_role_setting rs
left join pg_roles r on r.oid = rs.setrole
cross join lateral unnest(rs.setconfig) as s(setting)
where split_part(s.setting, '=', 1) in ('pgrst.db_schemas', 'pgrst.db_extra_search_path', 'search_path')
union all
select 'extension', '-', e.extname, e.extversion
from pg_extension e
where e.extname = 'pg_graphql'
order by 1, 2, 3;
```
- **Objet** : schémas exposés par PostgREST lorsqu'ils sont réglés en base, et présence de GraphQL. Le filtre sur trois noms de paramètres est **impératif** (règle 3.1-3).
- **Confirme** : `club` figure dans `pgrst.db_schemas` (ou dans QD). Pour H4 : `resultats` y figure.
- **Infirme** : `club` absent de Q06 **et** de QD.
- **Limite [I]** : sur l'hébergement Supabase, la liste des schémas exposés peut être tenue hors de la base ; une absence de ligne ici ne prouve rien. QD fait foi. Les règles de réflexion de `pg_graphql` pour des fonctions hors `public` ne sont pas établies par SECURITY : si l'extension est présente et que `club` figure dans un `search_path` de rôle API, la voie GraphQL est tenue pour **ouverte jusqu'à preuve contraire**.

#### QD — Contrôle visuel dans le tableau de bord (pas de SQL)

Dans les réglages de l'API du projet (Data API), relever **seulement les noms** des schémas exposés et du chemin de recherche supplémentaire, et l'état d'activation de GraphQL. Ne relever ni l'URL, ni les clés, ni aucun autre champ de cette page.
- **Confirme** : `club` exposé (pour `mes_golfs`) ; `resultats` exposé (pour H4) ; `public` exposé (pour `nils_calendrier`, s'il y est).

#### Q07 — Indicateurs calculés sur le corps (aucun texte renvoyé)

```sql
select p.oid::regprocedure::text                                   as signature,
       d.def ~* 'auth\.uid\s*\('                                    as cite_auth_uid,
       d.def ~* 'auth\.uid\s*\(\s*\)\s*=|=\s*auth\.uid\s*\(\s*\)'    as compare_a_auth_uid,
       d.def ~* 'auth\.(jwt|role)\s*\(|request\.jwt|current_user|session_user' as cite_role_ou_jeton,
       d.def ~* 'mon_joueur_id'                                     as cite_mon_joueur_id,
       d.def ~* 'coalesce\s*\([^;]*mon_joueur_id'                   as repli_sur_mon_joueur_id,
       d.def ~* 'anonym'                                            as cite_anonyme,
       d.def ~* 'v_joueur_anonymat'                                 as cite_vue_anonymat,
       d.def ~* 'licen[cs]e'                                        as cite_licence,
       d.def ~* '\mexecute\M|format\s*\('                           as sql_dynamique,
       d.def ~* 'raise\s+exception'                                 as leve_exception,
       (select bool_and(d.def ~* ('\m' || an || '\M'))
          from unnest(p.proargnames) an where an <> '')             as parametres_utilises,
       (select count(*) from regexp_matches(d.def, '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', 'g')) as nb_litteraux_adresse,
       (select count(*) from regexp_matches(d.def, '\d{6,}', 'g'))  as nb_suites_6_chiffres,
       (select count(*) from regexp_matches(d.def, '''[^'']{3,}''', 'g')) as nb_litteraux_texte
from pg_proc p
cross join lateral pg_get_functiondef(p.oid) as d(def)
where p.proname in ('mes_golfs', 'nils_calendrier')
order by 1;
```
- **Objet** : établir la logique de contrôle d'identité **sans afficher le corps**. Le texte reste côté serveur ; seuls des booléens et des comptages sont renvoyés.
- **Confirme** (surcharge `(text)` ou `nils_calendrier`) : `cite_licence = true` (ou paramètre utilisé) **et** `compare_a_auth_uid = false` **et** `leve_exception = false` ; `repli_sur_mon_joueur_id = true` correspond à la description de SKILLS (paramètre prioritaire, session en repli) ; `cite_anonyme = false` aggrave.
- **Infirme** : `compare_a_auth_uid = true` avec `leve_exception = true` (le paramètre est confronté à l'identité de session et rejeté s'il diffère). **QL est alors nécessaire** pour le confirmer : un indicateur n'est qu'une présomption.
- `nb_litteraux_adresse > 0` ou `nb_suites_6_chiffres > 0` : le corps contient des littéraux potentiellement personnels. **QL doit alors être lu à l'écran seulement**, jamais copié (§3.3).
- Ces expressions régulières sont des heuristiques : faux positifs (commentaires) et faux négatifs possibles [RR].

#### Q08 — Relations citées dans le corps

```sql
select p.oid::regprocedure::text                          as signature,
       n.nspname                                          as schema,
       c.relname                                          as relation,
       c.relkind                                          as type,
       d.def ~* ('\m' || n.nspname || '\.' || c.relname || '\M') as cite_qualifie
from pg_proc p
cross join lateral pg_get_functiondef(p.oid) as d(def)
join pg_class     c on c.relkind in ('r', 'v', 'm', 'p', 'f')
join pg_namespace n on n.oid = c.relnamespace
where p.proname in ('mes_golfs', 'nils_calendrier')
  and n.nspname not in ('pg_catalog', 'information_schema')
  and n.nspname not like 'pg_toast%'
  and d.def ~* ('\m' || c.relname || '\M')
order by 1, 2, 3;
```
- **Objet** : identifier les tables et vues lues (PL/pgSQL n'enregistre pas ses dépendances dans `pg_depend`). Renvoie des noms d'objets, aucune donnée.
- **Lecture** : retenir en priorité les lignes `cite_qualifie = true`. Les noms courts peuvent donner des faux positifs [RR]. Ne confirme ni n'infirme seul : sert à Q09 et Q10.

#### Q09 — Protection des relations lues et de `resultats.joueurs` (H4)

```sql
with cible as (
  select distinct c.oid
  from pg_proc p
  cross join lateral pg_get_functiondef(p.oid) as d(def)
  join pg_class     c on c.relkind in ('r', 'v', 'm', 'p', 'f')
  join pg_namespace n on n.oid = c.relnamespace
  where p.proname in ('mes_golfs', 'nils_calendrier')
    and n.nspname not in ('pg_catalog', 'information_schema')
    and n.nspname not like 'pg_toast%'
    and d.def ~* ('\m' || n.nspname || '\.' || c.relname || '\M')
  union
  select to_regclass('resultats.joueurs')::oid
), r as (
  select rolname from pg_roles where rolname in ('anon', 'authenticated')
)
select n.nspname                                       as schema,
       c.relname                                       as relation,
       c.relkind                                       as type,
       c.relrowsecurity                                as rls_active,
       c.relforcerowsecurity                           as rls_forcee,
       pg_get_userbyid(c.relowner)                     as proprietaire,
       r.rolname                                       as role,
       has_schema_privilege(r.rolname, n.oid, 'USAGE') as usage_schema,
       has_table_privilege(r.rolname, c.oid, 'SELECT') as select_table,
       (select count(*) from pg_policies pp
         where pp.schemaname = n.nspname and pp.tablename = c.relname
           and pp.cmd in ('SELECT', 'ALL')
           and (r.rolname = any(pp.roles) or 'public' = any(pp.roles))) as nb_politiques_lecture,
       (select count(*) from pg_policies pp
         where pp.schemaname = n.nspname and pp.tablename = c.relname
           and pp.cmd in ('SELECT', 'ALL') and pp.permissive = 'PERMISSIVE'
           and (r.rolname = any(pp.roles) or 'public' = any(pp.roles))
           and coalesce(pp.qual, '') in ('true', '(true)')) as nb_lecture_ouverte
from cible
join pg_class     c on c.oid = cible.oid
join pg_namespace n on n.oid = c.relnamespace
cross join r
where cible.oid is not null
order by 1, 2, 7;
```
- **Objet** : pour une fonction `INVOKER`, c'est la protection effective ; pour une fonction `DEFINER`, elle est contournée si le propriétaire de la fonction possède les tables ou a `BYPASSRLS` (Q01), sauf RLS forcée.
- **Confirme H4** : ligne `resultats.joueurs` / `authenticated` avec `usage_schema = true`, `select_table = true`, et (`rls_active = false` ou `nb_lecture_ouverte > 0`), plus `resultats` exposé (Q06, QD).
- **Infirme H4** : `usage_schema = false` ou `select_table = false` ; ou RLS active sans politique de lecture ouverte (voir Q10 pour la nature des politiques).
- **Pour `mes_golfs` en `INVOKER`** : l'alerte est confirmée si, pour `anon`, les tables lues sont accessibles (`usage_schema`, `select_table`, et RLS absente ou politique ouverte).

#### Q10 — Politiques de lecture des schémas concernés (sans expressions)

```sql
select pp.schemaname, pp.tablename, pp.policyname, pp.permissive, pp.roles, pp.cmd,
       pp.qual is null                               as sans_using,
       coalesce(pp.qual, '') in ('true', '(true)')   as using_ouvert,
       coalesce(pp.qual, '') ~* 'auth\.uid'          as using_cite_auth_uid,
       coalesce(pp.qual, '') ~* 'anonym'             as using_cite_anonyme,
       length(pp.qual)                               as taille_using,
       md5(coalesce(pp.qual, ''))                    as empreinte_using
from pg_policies pp
where pp.schemaname in ('resultats', 'club', 'analytics')  -- ajouter les schémas apparus en Q08
  and pp.cmd in ('SELECT', 'ALL')
order by 1, 2, 3;
```
- **Objet** : qualifier les politiques sans afficher leurs expressions, qui peuvent contenir des littéraux (une adresse d'administration figurait dans des définitions en S-2 [D SRC §6]).
- **Confirme H4** : sur `resultats.joueurs`, une politique `PERMISSIVE` pour `authenticated` ou `public` avec `using_ouvert = true` (« politique de lecture ouverte » décrite le 28/11 [D SRC §4]).
- **Infirme H4** : toutes les politiques de lecture de `resultats.joueurs` citent `auth.uid` ou `anonyme` d'une façon que QL-bis (lecture visuelle facultative de l'expression, mêmes règles que QL) confirme restrictive.
- La modification de schémas dans la clause `in (...)` est la seule adaptation admise, avec QA.

#### Q11 — H4 : lisibilité colonne par colonne de `resultats.joueurs`

```sql
select r.rolname                                                       as role,
       a.attnum                                                        as rang,
       a.attname                                                       as colonne,
       has_column_privilege(r.rolname, a.attrelid, a.attnum, 'SELECT') as lecture_colonne
from pg_attribute a
cross join (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r
where a.attrelid = to_regclass('resultats.joueurs')
  and a.attnum > 0
  and not a.attisdropped
order by 1, 2;
```
- **Objet** : savoir si la colonne `anonyme`, et les colonnes d'identité (nom, licence), sont lisibles. Renvoie des **noms de colonnes**, pas de valeurs.
- **Confirme H4** : `authenticated` / `anonyme` / `true`, combiné à Q09 (schéma, RLS) et à l'exposition (Q06, QD).
- **Infirme H4** : `false` pour `anonyme` (droits par colonne restreints).
- Ce droit est nécessaire mais pas suffisant : il ne tient compte ni de l'`USAGE` du schéma ni de la RLS (Q09).

#### Q12 — Droit `CREATE` sur les schémas (détournement du `search_path`)

```sql
select n.nspname                                        as schema,
       r.rolname                                        as role,
       has_schema_privilege(r.rolname, n.oid, 'CREATE') as create_schema
from pg_namespace n
cross join (select rolname from pg_roles where rolname in ('anon', 'authenticated')) r
where n.nspname in ('public', 'club', 'analytics', 'resultats', 'nils_m', 'extensions')
order by 1, 2;
```
- **Objet** : une fonction `DEFINER` sans `search_path` fixe (Q01) n'est détournable que si un rôle appelant peut créer des objets dans un schéma du chemin.
- **Aggrave** : `create_schema = true` pour `anon` ou `authenticated`, combiné à `config_fonction = (aucun)` en Q01.
- **Rassure** : `false` partout.

#### Q13 — Même classe de risque : fonctions `DEFINER` appelables par `anon`

```sql
select n.nspname                                                          as schema,
       p.oid::regprocedure::text                                          as signature,
       pg_get_function_identity_arguments(p.oid) ~* 'text|character varying' as argument_texte,
       p.proconfig is not null                                            as config_fixee
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where p.prosecdef
  and n.nspname not in ('pg_catalog', 'information_schema', 'auth', 'storage', 'realtime',
                        'graphql', 'graphql_public', 'extensions', 'pgsodium', 'pgsodium_masks',
                        'vault', 'supabase_functions', 'supabase_migrations', 'net', 'cron',
                        'pgbouncer', '_realtime', '_analytics')
  and n.nspname not like 'pg_toast%'
  and has_function_privilege('anon', p.oid, 'EXECUTE')
  and has_schema_privilege('anon', n.oid, 'USAGE')
order by 1, 2;
```
- **Objet** : vérifier que `mes_golfs(text)` n'est pas un cas isolé. Ne renvoie que des signatures.
- **Lecture** : toute ligne avec `argument_texte = true` hors fonctions connues comme publiques est un candidat de même nature, à soumettre à CORE. Une liste vide hors `mes_golfs` limite l'alerte à ce seul objet.
- **Lacune de couverture** : les schémas gérés par Supabase sont exclus volontairement [RR].

#### Q14 — Compteurs d'appels agrégés

```sql
select current_setting('track_functions')                                   as suivi_fonctions,
       (select stats_reset from pg_stat_database where datname = current_database()) as compteurs_base_depuis,
       s.funcid::regprocedure::text                                         as signature,
       s.calls                                                              as nb_appels,
       round(s.total_time::numeric, 1)                                      as duree_totale_ms
from (select 1) x
left join pg_stat_user_functions s on s.funcname in ('mes_golfs', 'nils_calendrier')
order by 3;
```
- **Objet** : savoir si la surcharge `(text)` est utilisée, ce qui informe CORE sur ses appelants légitimes et l'urgence. Aucun rôle, aucune adresse, aucun paramètre n'est renvoyé.
- **Lecture** : `suivi_fonctions = none` ou aucune ligne : information indisponible [I]. `nb_appels > 0` pour `(text)` : la surcharge est appelée par **quelqu'un** (le compteur ne distingue pas `anon` d'un appelant légitime). Les fonctions SQL intégrées en ligne par l'optimiseur ne sont pas comptées [RR].

### 3.3 QL — Lecture visuelle du corps (si Q07 ne suffit pas)

```sql
select pg_get_functiondef(p.oid)
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'club' and p.proname = 'mes_golfs';
-- puis, si utile, même requête avec p.proname = 'nils_calendrier'
```

**Avertissement** : le corps peut contenir des **littéraux sensibles** (adresse d'administration, licence de test, nom). Q07 en donne le nombre. Conditions (MANDAT) :
- lecture **à l'écran par Kris**, dans l'éditeur SQL du tableau de bord ; **pas** par l'agent de la session de cadrage (le corps entrerait dans sa transcription) ;
- aucune copie, aucun export CSV, aucune capture d'écran transmise ;
- restitution **uniquement** par la grille ci-dessous, en réponses fermées et numéros de ligne de la définition.

| # | Question | Réponse attendue |
|---|---|---|
| L1 | Le paramètre texte sert-il à retrouver un joueur (par licence) ? | oui / non, ligne |
| L2 | Ce joueur est-il comparé à l'identité de session (`auth.uid()` ou `mon_joueur_id()`), avec rejet en cas de différence ? | oui / non, ligne |
| L3 | Le paramètre est-il prioritaire sur l'identité de session (repli seulement s'il est nul) ? | oui / non |
| L4 | Un filtre sur `anonyme` (ou `v_joueur_anonymat`) est-il appliqué ? | oui / non |
| L5 | Catégories de colonnes renvoyées : club ou golf ; identifiant de joueur ; nom ; licence ; autre (à nommer par catégorie) | liste de catégories, sans valeur |
| L6 | Le paramètre est-il concaténé dans du SQL dynamique (`execute` avec `||`), ou passé proprement (`using`, `format('%L')`) ? | concaténé / propre / sans objet |
| L7 | Autres fonctions appelées (noms seulement) | liste de noms |
| L8 | Littéraux : nombre et nature (adresse, suite de chiffres, nom, autre), **sans valeur** | ex. « 1 adresse, ligne 14, caviardée » |
| L9 | Comportement si aucun joueur ne correspond (vide, erreur, message distinct) : oracle d'existence ? | vide / erreur / message distinct |

Si Kris juge utile de transmettre un passage, chaque littéral est remplacé par `[CAVIARDÉ:type]` avant transmission, et le passage subit le Grep de comptage de ZEUS (SEC-NE-08, Q3) avant d'être remis à SECURITY.

### 3.4 QA — Agrégat facultatif sur le format des licences

À n'exécuter **que si** l'alerte est confirmée ou partielle, pour qualifier le risque d'énumération. La table et la colonne viennent de Q08 et de QL (L1).

```sql
select count(*)                                                           as nb_lignes,
       count(<colonne_licence>)                                           as nb_non_nuls,
       count(distinct <colonne_licence>)                                  as nb_distincts,
       min(length(<colonne_licence>::text))                               as longueur_min,
       max(length(<colonne_licence>::text))                               as longueur_max,
       round(100.0 * avg(case when <colonne_licence>::text ~ '^\d+$' then 1 else 0 end), 1) as pct_numeriques
from <schema>.<table>;   -- <à compléter> : uniquement des noms d'objets, jamais une valeur
```
- **Objet** : une licence purement numérique et de longueur fixe rend l'énumération triviale. Une seule ligne d'agrégats ; **ni `min` ni `max` de la valeur elle-même** (ils révéleraient une licence).
- **Aggrave** : `pct_numeriques` proche de 100 et `longueur_min = longueur_max`.
- Vérifier avant exécution que `<schema>.<table>` est une table (`type = r` en Q08) et non une vue.

### 3.5 Décompte

**15 requêtes de relevé** (Q00 à Q14), **1 contrôle visuel** du tableau de bord (QD), **1 lecture visuelle** du corps (QL, conditionnelle), **1 agrégat facultatif** (QA). Toutes les requêtes sauf QA portent sur le catalogue ; QA ne renvoie qu'une ligne d'agrégats.

---

## 4. Format de restitution (Kris vers SECURITY, par ZEUS)

En-tête obligatoire :

```
Relevé SEC-NE-09 — projet : <libellé : FanZone prod | FanZone recette | EOS prod | EOS recette>
Date et heure (UTC) : <...>   Exécutant : Kris   Moyen : <éditeur SQL du tableau de bord | session de cadrage, outil et mode (lecture seule ou non)>
Rôle d'exécution (Q00) : <...>   Marqueur recette (Q00) : <vrai/faux>
Écarts au protocole : <aucun | liste : requête, nature de l'écart>
Erreurs : <aucune | requête, code d'erreur, sans recopier de valeur contenue dans le message>
Déclaration : aucune donnée personnelle, aucun secret, aucun littéral de corps de fonction ou de politique,
aucune valeur de réglage hors pgrst.db_schemas, pgrst.db_extra_search_path et search_path.
```

Puis un tableau par requête, colonnes identiques à celles de la requête, copiées telles quelles (ce sont des noms d'objets, des booléens, des comptages et des empreintes) :

| Requête | Contenu à restituer |
|---|---|
| Q00 | une ligne |
| Q01 à Q05 | toutes les lignes ; en Q01, si `config_fonction` contient autre chose que `search_path`, remplacer la valeur par `[autre paramètre : <nom>]` |
| Q06 + QD | toutes les lignes de Q06 ; pour QD, la liste des noms de schémas exposés, du chemin supplémentaire, et GraphQL activé ou non |
| Q07 | toutes les lignes |
| Q08 | lignes `cite_qualifie = true`, plus le nombre de lignes `false` |
| Q09 à Q13 | toutes les lignes |
| Q14 | toutes les lignes |
| QL | grille L1 à L9 seulement |
| QA | la ligne d'agrégats, si exécutée |

Une synthèse en tête facilite l'analyse (facultative) :

| Contrôle | `mes_golfs(text)` | `nils_calendrier` | H4 `resultats.joueurs.anonyme` |
|---|---|---|---|
| Existe (Q01) | | | sans objet |
| DEFINER / INVOKER ; propriétaire BYPASSRLS (Q01) | | | sans objet |
| Appelable en base par `anon` / `authenticated` (Q02) | | | lecture `anonyme` (Q11) |
| Schéma exposé par l'API (Q06, QD) | `club` : | | `resultats` : |
| Contrôle d'identité présent (Q07, L2) | | | sans objet |
| RLS et politique ouverte (Q09, Q10) | | | |

ZEUS fait le Grep de comptage (adresse, suite de 7 chiffres ou plus, motifs de secret) sur la restitution avant de la remettre à SECURITY (SEC-NE-08, Q3).

---

## 5. Critères de décision après relevé

### 5.1 `club.mes_golfs(text)`

| Verdict | Conditions |
|---|---|
| **Confirmée** | surcharge présente (Q01) **et** `appelable_en_base = true` pour `anon` (Q02) **et** `club` exposé (Q06 ou QD, ou GraphQL tenu ouvert) **et** absence de contrôle d'identité (Q07 `compare_a_auth_uid = false`, ou L2 = non) **et** données accessibles (`DEFINER` avec propriétaire contournant la RLS, ou `INVOKER` avec tables lisibles par `anon` en Q09) |
| **Partielle** | l'une des variantes : appelable seulement par `authenticated` ; appelable par `anon` en base mais `club` non exposé (latente) ; contrôle d'identité ambigu (indicateurs contradictoires, L2 incertain) ; `INVOKER` et tables protégées pour `anon` mais pas pour `authenticated` |
| **Infirmée** | surcharge absente ; ou `appelable_en_base = false` pour `anon` et `authenticated` ; ou L2 = oui avec rejet (le paramètre est confronté à l'identité de session) |

L'avis Q-S1 (d) reste **BLOQUÉ pour la P4** quel que soit le verdict, jusqu'au correctif ou jusqu'à une infirmation complète qualifiée par SECURITY.

### 5.2 `nils_calendrier`

**Confirmé** si une surcharge est appelable par `authenticated` ou `anon` (Q02), dans un schéma exposé, sans comparaison du paramètre d'identité à la session (Q07, L2). **Infirmé** si elle n'est appelable que par `service_role` ou un rôle dédié, ou si elle confronte le paramètre à `auth.uid()`. La règle de mandat de Q-S1 §4.4 (contrôle d'identité avant l'appel, jamais une identité venue du modèle) s'applique dans tous les cas.

### 5.3 H4

**Confirmé** si `authenticated` a `USAGE` sur `resultats`, `SELECT` sur `anonyme` (Q11), RLS absente ou politique de lecture ouverte (Q09, Q10), et `resultats` exposé (Q06, QD). **Partiel** si l'exposition n'est pas établie ; **infirmé** si l'un des droits manque ou si les politiques sont restrictives (QL-bis). H4 confirmé est un **prérequis bloquant de production pour toute la P4** (Q-S1 (c)).

### 5.4 Mesures conservatoires à proposer à Kris (NE PAS APPLIQUER)

Ces mesures sont des **propositions**. Aucune n'est appliquée par SECURITY ni par un agent. Chacune demande un GO explicite de Kris et, sauf urgence décidée par lui, l'avis préalable de CORE (5.5). L'état de référence pour le retour arrière est la sortie de Q03, conservée avec l'avis.

| Si | Mesure proposée | Effet sur les appelants | Retour arrière |
|---|---|---|---|
| Confirmée | M1 : `revoke execute on function club.mes_golfs(text) from public, anon;` | coupe tout appel non connecté ; `service_role` et propriétaire inchangés | `grant execute on function club.mes_golfs(text) to <rôles de Q03>;` |
| Confirmée ou partielle (`authenticated`) | M2 : idem, en ajoutant `authenticated` | coupe aussi les membres connectés | idem |
| Après identification des appelants | M3 (CORE) : supprimer la surcharge, ou y ajouter un rejet si la licence fournie ne correspond pas à l'identité de session ; fixer `search_path` | correctif durable | redéploiement de la définition sauvegardée (empreinte de Q01) |
| Q05 montre des privilèges par défaut ouverts | M4 : corriger les privilèges par défaut du schéma concerné (règle S-4) | empêche la réapparition | rétablissement des privilèges par défaut relevés en Q05 |
| H4 confirmé | M5 : retirer `resultats` des schémas exposés, ou révoquer `select (anonyme)` pour `authenticated`, ou rendre la politique restrictive, selon l'usage établi par CORE | à évaluer : risque de rupture de l'application | rétablissement de l'état relevé |
| Q13 révèle d'autres cas | M6 : même instruction, fonction par fonction | — | — |

SECURITY recommande M1 comme mesure de **premier niveau** si l'alerte est confirmée : elle est étroite, réversible en une instruction, et ne touche pas les appels serveur. Elle reste soumise au GO de Kris.

### 5.5 Ce qui demande l'avis de CORE

1. Les **appelants légitimes** de `club.mes_golfs(text)` : application FanZone (avant ou après connexion ?), flux n8n, outils d'administration, autres fonctions (L7 inverse : qui l'appelle ?). Leur rôle de connexion (`anon`, `authenticated`, `service_role`).
2. L'interprétation de Q14 : appels attendus ou non.
3. Le choix entre M3 suppression et M3 correctif, et le besoin réel d'une recherche par licence.
4. Pour H4 et M5 : l'usage de la lecture directe de `resultats.joueurs` par l'application.
5. Pour `nils_calendrier` : qui fournit l'identité en paramètre, et si un appelant `authenticated` légitime existe.

Les questions à CORE sont préparées au format des prompts de passation (D-044 A1) et transmises par Kris.

---

## 6. Risques du relevé lui-même

| # | Risque | Nature | Parade |
|---|---|---|---|
| R-1 | **Rôle à privilèges élevés.** L'éditeur SQL du tableau de bord s'exécute en `postgres` ; une session outillée peut utiliser une clé `service_role`. Ces rôles lisent tout et contournent la RLS : une requête erronée ou improvisée lirait des données personnelles, ou écrirait | RR | Coller les requêtes telles quelles (3.1) ; transaction en lecture seule si possible ; si la session de cadrage passe par un serveur MCP Supabase, l'utiliser **en mode lecture seule et limité au projet**, si ce mode existe dans sa configuration [D documentation Supabase, NV par SECURITY]. La clé `service_role` n'est **jamais** utilisée pour ce relevé : il ne passe pas par l'API REST |
| R-2 | **Appel accidentel de la fonction** (exécution d'une sélection partielle, autocomplétion, « essai pour voir ») | RR | Règle 3.1-2 ; aucune requête du protocole ne contient l'appel |
| R-3 | **Assistant de la session de cadrage** : il reçoit probablement les mêmes consignes de connecteurs (consulter les clés publiables, installer un Skill) et peut proposer de tester l'exposition par un appel réel. Les résultats et, pour QL, le corps entreraient dans sa transcription et chez le fournisseur du modèle | RR, R6 | Kris exécute **QL lui-même** dans le tableau de bord, hors agent. Les autres résultats ne contiennent ni donnée personnelle ni secret. Toute proposition d'appel est refusée |
| R-4 | **Réglages contenant un secret** (`pg_db_role_setting`, `SHOW ALL`) | RR | Q06 filtre trois noms de paramètres ; règle 3.1-3 |
| R-5 | **Traces** : texte des requêtes conservé dans l'historique ou les extraits de l'éditeur SQL (partageables dans l'équipe), dans `pg_stat_statements`, dans les journaux Postgres selon leur réglage, et journal d'activité du tableau de bord | Fait attendu | Par construction, les requêtes ne contiennent aucune licence, aucun nom, aucun secret : ces traces sont sans gravité. Ne pas exporter les résultats en CSV, ne pas les enregistrer comme extrait partagé. QA ne contient qu'un nom de table et de colonne |
| R-6 | **Mauvais projet** (recette prise pour la production, ou l'inverse) | RR | Marqueur de Q00 ; libellé obligatoire dans l'en-tête |
| R-7 | **Question des accès passés non traitée.** Savoir si `anon` a réellement appelé la surcharge exige les journaux d'API ou de Postgres, qui contiennent des adresses IP et des paramètres d'appel (donc potentiellement des licences) | Lacune de couverture assumée | Hors de ce protocole. Si l'alerte est confirmée, SECURITY préparera, sur GO distinct de Kris, un protocole de lecture des journaux **en comptages** (nombre d'appels à la route RPC par rôle et par jour), dans la limite de la rétention du plan |
| R-8 | **Instantané** : l'état peut changer après le relevé (essais CORE, migrations) | RR | Horodatage ; empreintes de Q01 pour détecter une modification ultérieure |
| R-9 | **Fiabilité déclarative** : SECURITY ne peut pas vérifier que les requêtes ont été exécutées telles quelles, sur le bon projet, ni que la restitution est complète | NV | Le résultat sera classé [D Kris]. Les recoupements internes (Q03 contre Q04, Q02 contre Q03, Q07 contre QL) permettent de détecter une incohérence, pas une omission |
| R-10 | **Heuristiques** de Q07, Q08 et Q10 (expressions régulières sur le texte) | RR | Présomptions seulement ; QL tranche les cas douteux |

---

## 7. Avis de SECURITY sur ce protocole

**AUTORISÉ**, pour exécution **par Kris seul**, depuis sa session de cadrage, dans le cadre de D-044 U1.

- **Ce qui est imposé techniquement (TECH)** : rien du côté de NILS ENGINE. Aucune protection technique n'empêche une session outillée d'appeler la fonction ou de lire des données. La seule protection TECH possible est le mode lecture seule de la connexion utilisée (transaction en lecture seule, ou outil configuré en lecture seule), qui empêche les écritures mais **pas** les lectures de données.
- **Règles de mandat (MANDAT)** : règles 3.1, conditions de QL, format du §4, aucune mesure du §5.4 sans GO.

**Réserves bloquantes**
1. Aucun appel de `club.mes_golfs` (aucune surcharge) ni de `nils_calendrier`, sous aucune forme, ni par SQL ni par l'API, ni avec une vraie licence, ni avec une valeur fictive.
2. Aucune lecture de réglage de base hors des trois paramètres de Q06.
3. Le corps des fonctions et les expressions des politiques ne sont ni copiés ni transmis ; restitution par la grille L1 à L9 seulement.
4. Aucune mesure du §5.4 n'est appliquée sans GO explicite de Kris ; R6 n'est pas levée par ce protocole.

**Réserves non bloquantes**
- NB-1 : faire Q00 à Q14 d'abord sur FanZone recette (données synthétiques) pour vérifier que les requêtes s'exécutent sans erreur, puis en production.
- NB-2 : conserver la sortie de Q03 et les empreintes de Q01 comme état de référence du retour arrière.
- NB-3 : ZEUS rétablit D-043 dans `DECISIONS.md` (écart du §0).

**NV** : exécution conforme du relevé ; existence et comportement exacts du mode lecture seule de l'outil de la session de cadrage ; règles de réflexion de `pg_graphql` ; source de vérité des schémas exposés sur l'hébergement Supabase. SECURITY n'a exécuté aucune requête : la syntaxe a été revue à la lecture, pas testée.
