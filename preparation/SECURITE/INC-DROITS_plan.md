# INC-DROITS : fonctions et droits ouverts aux visiteurs sur FanZone Production

SECURITY, mission INC-DROITS, 04/12/2026 (D-440, D-446). Préparation seulement : aucune connexion, aucune exécution. Aucun SQL de ce document n'a été exécuté ni testé. Sources sous `C:\NILS\depot_cartes\core\`.

## 0. Conclusion

- **À traiter aujourd'hui** : retirer à `anon` et à `PUBLIC` l'exécution de `supprimer_competition(text,text)` et de `maj_hole_stats_licences(text[],integer)` (gestes A puis B). Geste court, réversible, sans usage anonyme connu.
- D'après CORE, un visiteur non connecté, avec la seule clé publique de l'application, peut appeler `supprimer_competition`. **Ce qu'elle détruit est inconnu** : son corps n'est pas dans les fichiers.
- **Seconde priorité** : la lecture anonyme des noms de joueurs (données personnelles). Elle se mesure avec A ; la corriger demande une décision, car des écrans publics en dépendent peut-être.
- Aucun élément consulté n'établit un abus ; son absence n'est pas prouvée.
- Indépendant de l'Alpha : la Passerelle n'expose pas ces fonctions.

## 1. Ce que peut un visiteur non connecté, d'après les fichiers

| Objet | Détruire ou lire | Statut de la preuve | Urgence |
|---|---|---|---|
| `public.supprimer_competition(text,text)` | Supprimer, probablement une compétition et ce qui en dépend (déduit du nom) | **Déclaré** par CORE (`consultation\PROPOSITION_CONSULTATION_MAITRISEE_v1_1.md` l. 110-112) : `SECURITY DEFINER`, écrit, exécutable par `anon`, aucun contrôle d'identité visible. Corps, tables touchées, usage : **inconnus** | **Très haute : jour même** |
| `public.maj_hole_stats_licences(text[],integer)` | Faire effacer puis recalculer `fanzone_hole_stats` pour une saison, entière si la liste est nulle ; répétable, calcul potentiellement lourd | **Établi** : corps (`02` l. 9861-10005). Effacement et recalcul dans le même appel ; seules des lignes que les sources ne reproduisent plus seraient perdues (existence inconnue). `PUBLIC` : déclaré ; effet pour `anon` à confirmer | **Haute : même geste** |
| 31 autres fonctions du relevé de 33 | Rien sans identité | **Déclaré** : 27 contrôlent `auth.uid()` ou un rôle admin, 4 sont des déclencheurs non appelables. Noms absents des fichiers, contrôles non testés | Faible ; liste à confirmer par A |
| Noms dans `resultats.joueurs` | **Lire** `prenom`, `nom`, `nom_ffgolf`, `nom_norm`, `user_id`, `categorie`, `sexe`, `ligue`, `index_actuel` ; mineurs possibles | **Établi dans les fichiers** : usage du schéma et lecture par colonne (`06` l. 44, 101), politique « tout visible » (`04` l. 139, relevé du 25/11) qui ne filtre pas `anonyme`. Exposition du schéma `resultats` par l'API : **inconnue** | Haute si le schéma est exposé |
| `resultats.resultats` | **Lire** notamment `joueur_texte`, `ligne_brute` | Idem (`06` l. 102 ; `04` l. 142) | Idem |
| `resultats.joueurs`, `resultats.resultats`, `resultats.epreuves` : droits d'écriture et `TRUNCATE` d'`anon` | `INSERT`, `UPDATE`, `DELETE` : en principe arrêtés par la RLS (écriture réservée au super-administrateur connecté). `TRUNCATE` échappe à la RLS, mais **aucune voie d'appel n'est établie** | Droits : **établis** (`06` l. 64, 68, 75). Politiques : `04` l. 133-144 (25/11), état actuel à confirmer | Moyenne (défense en profondeur) |
| `public.profiles`, `public.fanzone_user_linked_players`, `public.golf_courses`, `resultats.clubs`, `resultats.epreuves_cal`, `resultats.categories_calculees` : tous droits | Même raisonnement. `golf_courses` est lisible par tous (`04` l. 92). Politiques de `categories_calculees` absentes des fichiers | Droits : `calendrier\05` l. 44-47. RLS active déclarée | Moyenne ; `categories_calculees` à vérifier |
| `analytics.habitudes_joueur(uuid,date,text)` | **Anonyme : non**, d'après les fichiers (`anon` n'a pas l'usage du schéma `analytics`). **Tout compte connecté** pourrait lire les statistiques de jeu de n'importe quel joueur, si le schéma est exposé | **Établi** : `SECURITY DEFINER`, aucun contrôle d'appelant dans les lignes lues (`02` l. 500-569), `EXECUTE` à `PUBLIC` (`06` l. 85), usage pour `authenticated` (`06` l. 41) | Moyenne à haute |

**Inconnu aussi** : état réel au moment présent ; usages par l'application, l'administration, les scripts d'import et n8n ; sauvegardes disponibles ; abus passés.

## 2. Geste A : confirmer, en lecture seule

Par Kris, dans l'éditeur SQL, une requête à la fois. Seul le catalogue est lu : aucune ligne applicative, aucun corps de fonction affiché. **Ne jamais appeler les fonctions, même « pour essayer ».**

```sql
-- Q1 : fonctions SECURITY DEFINER écrivantes ouvertes à PUBLIC
with f as (
  select p.oid, p.oid::regprocedure::text as fonction, pg_get_userbyid(p.proowner) as proprietaire,
         has_schema_privilege('anon', p.pronamespace, 'usage')
           and has_function_privilege('anon', p.oid, 'execute') as anon,
         has_schema_privilege('authenticated', p.pronamespace, 'usage')
           and has_function_privilege('authenticated', p.oid, 'execute') as connecte,
         p.prorettype in ('trigger'::regtype, 'event_trigger'::regtype) as declencheur,
         p.prosrc ~* '\m(insert|update|delete|truncate)\M' as ecrit,
         p.prosrc ~* 'auth\.(uid|jwt|role)|is_superadmin|mon_joueur_id' as cite_identite,
         p.proname,
         exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
                 where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public_exec
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where p.prosecdef and n.nspname !~ '^pg_' and n.nspname <> 'information_schema'
)
select fonction, proprietaire, anon, connecte, public_exec, declencheur, ecrit, cite_identite
from f
where (public_exec and ecrit)
   or proname in ('supprimer_competition','maj_hole_stats_licences','habitudes_joueur')
order by anon desc, declencheur, cite_identite, fonction;

-- Q2 : qui appelle ces fonctions depuis la base
select c.oid::regprocedure as appelant, c.prosecdef as definer,
       pg_get_userbyid(c.proowner) as proprietaire, cible
from pg_proc c
cross join unnest(array['supprimer_competition','maj_hole_stats_licences','habitudes_joueur']) cible
where position(cible in c.prosrc) > 0 and c.proname <> cible;

-- Q2b : rôles à connexion qui peuvent aujourd'hui exécuter les deux fonctions
select r.rolname, f as fonction
from pg_roles r
cross join unnest(array['public.supprimer_competition(text,text)',
                        'public.maj_hole_stats_licences(text[],integer)']) f
where r.rolcanlogin and has_function_privilege(r.rolname, f, 'execute');

-- Q3 : tables et vues où anon peut écrire
select c.oid::regclass as objet, c.relkind, c.relrowsecurity as rls, c.reloptions,
       has_table_privilege('anon', c.oid, 'insert')   as ins,
       has_table_privilege('anon', c.oid, 'update')   as maj,
       has_table_privilege('anon', c.oid, 'delete')   as sup,
       has_table_privilege('anon', c.oid, 'truncate') as vidage,
       (select string_agg(p.policyname || ' [' || p.cmd || ']', ', ') from pg_policies p
         where p.schemaname = n.nspname and p.tablename = c.relname
           and p.cmd <> 'SELECT' and p.roles && array['anon','public']::name[]) as politiques_ecriture
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname in ('public','resultats','club','analytics','fanzone')
  and c.relkind in ('r','p','v','m','f')
  and has_schema_privilege('anon', n.oid, 'usage')
  and (has_table_privilege('anon', c.oid, 'insert') or has_table_privilege('anon', c.oid, 'update')
    or has_table_privilege('anon', c.oid, 'delete') or has_table_privilege('anon', c.oid, 'truncate'))
order by rls, 1;

-- Q4 : lecture anonyme des noms
select has_schema_privilege('anon','resultats','usage') as schema_resultats,
       has_column_privilege('anon','resultats.joueurs','nom','select') as nom,
       has_column_privilege('anon','resultats.joueurs','user_id','select') as user_id,
       (select bool_or(qual = 'true') from pg_policies
         where schemaname = 'resultats' and tablename = 'joueurs' and cmd in ('SELECT','ALL')
           and roles && array['anon','public']::name[]) as toutes_les_lignes;
```

Hors SQL, toujours par Kris : dans les réglages d'API du tableau de bord, noter si `resultats` et `analytics` figurent parmi les schémas exposés ; vérifier qu'une sauvegarde ou une restauration à un instant donné est disponible.

Lecture des résultats :
- Q1 : `cite_identite` à vrai ne prouve pas que le contrôle est efficace ; `ecrit` est une heuristique, le compte peut différer de 33. Toute autre ligne `anon` vrai, non déclencheur, sans identité citée, rejoint le geste B après examen. Une autre signature des mêmes noms aussi.
- Q3 : une ligne sans RLS, ou une vue (`relkind` v sans `security_invoker`) avec écriture ouverte, remonte au niveau « jour même ».

## 3. Corrections

Elles ne touchent ni les données ni le corps des fonctions.

### Geste B (le plus urgent) : fermer les deux fonctions aux anonymes

B1, sauvegarde : exécuter, puis conserver les lignes produites.

```sql
select format('grant execute on function %s to %s;', p.oid::regprocedure,
              case when a.grantee = 0 then 'public' else quote_ident(r.rolname) end) as retour
from pg_proc p
cross join lateral aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a
left join pg_roles r on r.oid = a.grantee
where p.oid in ('public.supprimer_competition(text,text)'::regprocedure,
                'public.maj_hole_stats_licences(text[],integer)'::regprocedure)
  and a.privilege_type = 'EXECUTE';
```

B2, retrait (tout ou rien) :

```sql
begin;
revoke execute on function public.supprimer_competition(text,text)           from public, anon;
revoke execute on function public.maj_hole_stats_licences(text[],integer)    from public, anon;
-- maintien explicite de ce que ces deux rôles tenaient de PUBLIC
grant  execute on function public.supprimer_competition(text,text)           to authenticated, service_role;
grant  execute on function public.maj_hole_stats_licences(text[],integer)    to authenticated, service_role;
do $$ begin
  if has_function_privilege('anon','public.supprimer_competition(text,text)','execute')
  or has_function_privilege('anon','public.maj_hole_stats_licences(text[],integer)','execute') then
    raise exception 'anon garde EXECUTE : rien n''est applique';
  end if;
end $$;
commit;
```

- **Usages préservés** : l'appel de `maj_hole_stats_licences` par le déclencheur `club.tg_cartes_analyse` (`SECURITY DEFINER`, `02` l. 8588, 8630), sous réserve que Q2 montre un propriétaire qui garde le droit ; les comptes connectés et `service_role`.
- **Cassé** : un appel sans connexion (écran d'administration utilisant la seule clé publique) ; un rôle de Q2b autre que ceux nommés qui ne tenait le droit que de `PUBLIC` (lui accorder alors explicitement, s'il est légitime).
- **Reste ouvert après B** : tout compte connecté peut encore appeler les deux fonctions. Si l'inscription est libre, le risque demeure : enchaîner C.
- **Retour arrière** :

```sql
begin;
revoke execute on function public.supprimer_competition(text,text)        from authenticated, service_role;
revoke execute on function public.maj_hole_stats_licences(text[],integer) from authenticated, service_role;
-- coller ici les lignes conservées en B1
commit;
```

### Geste C : fermer aussi aux comptes connectés

Préalable : Kris (ou CORE, sur le code, sans accès à la production) vérifie que l'application n'appelle pas ces fonctions depuis une session d'utilisateur ; Kris lit le corps de `supprimer_competition`. Sans réponse sous 24 h, SECURITY recommande de retirer quand même : un bouton d'administration en panne se répare, une suppression moins.

```sql
revoke execute on function public.supprimer_competition(text,text)        from authenticated;
revoke execute on function public.maj_hole_stats_licences(text[],integer) from authenticated;
-- retour : les deux mêmes lignes avec « grant ... to authenticated »
```

Si l'administration en a besoin : correction durable par CORE (contrôle d'administrateur dans la fonction), hors de ce plan.

### Geste D : `habitudes_joueur`

Préalable : Q2 ne montre que des appelants `definer` de même propriétaire (les fichiers en montrent deux appels, `02` l. 107 et 2503, tous deux dans des fonctions `SECURITY DEFINER`) ; aucun appel direct par l'application.

```sql
begin;
revoke execute on function analytics.habitudes_joueur(uuid,date,text) from public, anon, authenticated;
grant  execute on function analytics.habitudes_joueur(uuid,date,text) to service_role;
commit;
-- retour (droits par défaut d'après 06 l. 85, à confirmer par proacl avant le geste) :
--   grant execute on function analytics.habitudes_joueur(uuid,date,text) to public;
--   revoke execute on function analytics.habitudes_joueur(uuid,date,text) from service_role;
```

D'autres fonctions `analytics` prenant un identifiant de joueur peuvent être dans le même cas : Q1 les liste si elles écrivent ; celles qui ne font que lire ne sont pas couvertes ici.

### Geste E : retirer `TRUNCATE` et les droits annexes

Préalable : Q3. L'API REST n'offre pas de `TRUNCATE` ; aucun usage connu.

```sql
revoke truncate, references, trigger on
  public.profiles, public.fanzone_user_linked_players, public.golf_courses,
  resultats.joueurs, resultats.resultats, resultats.epreuves,
  resultats.clubs, resultats.epreuves_cal, resultats.categories_calculees
from anon, authenticated;
-- retour : même liste avec « grant truncate, references, trigger on ... to anon, authenticated »
```

Ensuite, si Q3 ne montre aucune politique d'écriture réellement destinée aux anonymes (les politiques `public` fondées sur `auth.uid()` ne leur ouvrent rien) :

```sql
revoke insert, update, delete on
  public.profiles, public.fanzone_user_linked_players, public.golf_courses,
  resultats.joueurs, resultats.resultats, resultats.epreuves,
  resultats.clubs, resultats.epreuves_cal, resultats.categories_calculees
from anon;
-- retour : même liste avec « grant insert, update, delete on ... to anon »
```

Effet possible : une écriture anonyme aujourd'hui sans effet renverrait une erreur de droit. Le retour arrière suppose que Q3 confirme que chaque objet portait ces droits ; sinon, retirer l'objet de la liste.

### Geste F : noms lisibles sans connexion

Décision de produit avant tout retrait : quels écrans publics affichent des noms ? Le drapeau `anonyme` doit-il masquer la ligne ? Retrait minimal proposé, le lien entre une personne et un compte :

```sql
revoke select (user_id) on resultats.joueurs from anon;
-- retour : grant select (user_id) on resultats.joueurs to anon;
```

Il casse toute requête anonyme qui cite `user_id`. Les noms restent lisibles : leur masquage (retrait de colonnes, politique filtrant `anonyme`) demande une proposition de CORE après réponse aux deux questions.

## 4. Ordre

1. **Aujourd'hui** : A, puis B. B n'attend ni la lecture des corps ni la fin de l'analyse. Pas pendant un import ou une saisie de cartes en cours.
2. **Sous 24 à 48 h** : C ; journaux (geste H).
3. **Sous 7 jours, avant tout nouveau compte Alpha** : D, E, décision F.
4. Après chaque geste : rejouer Q1 ou Q3 ; vérifier l'enregistrement normal d'une carte (déclencheur) et un écran public de résultats. Contrôle par le catalogue et l'usage normal, jamais par un appel aux fonctions fermées.
5. Ensuite, par CORE : migration versionnée reprenant les retraits ; une fonction supprimée puis recréée retrouve les droits par défaut, et les privilèges par défaut des schémas sont à revoir.

## 5. Phrases d'accord (Kris)

Une phrase vaut pour son geste seul. Recommandation : Kris exécute lui-même. Pour confier un geste à un agent, la phrase nomme l'agent, l'accès et la fenêtre.

| Geste | Phrase exacte |
|---|---|
| A. Lecture | « J'autorise l'exécution en production, par moi-même, des requêtes en lecture seule Q1, Q2, Q2b, Q3, Q4 et B1 du plan INC-DROITS, et la consultation des schémas exposés et des sauvegardes. » |
| B. Anonymes | « J'autorise en production le retrait à PUBLIC et à anon de l'exécution de supprimer_competition et de maj_hole_stats_licences, en la maintenant pour authenticated et service_role, avec le retour arrière prévu. » |
| C. Connectés | « J'autorise en production le retrait à authenticated de l'exécution de supprimer_competition et de maj_hole_stats_licences, avec le retour arrière prévu. » |
| D. Habitudes | « J'autorise en production le retrait à PUBLIC, anon et authenticated de l'exécution de analytics.habitudes_joueur, en la maintenant pour service_role, avec le retour arrière prévu. » |
| E1. Vidage | « J'autorise en production le retrait à anon et authenticated des droits TRUNCATE, REFERENCES et TRIGGER sur les neuf tables listées au geste E, avec le retour arrière prévu. » |
| E2. Écritures | « J'autorise en production le retrait à anon des droits INSERT, UPDATE et DELETE sur les neuf tables listées au geste E, avec le retour arrière prévu. » |
| F. Lien compte | « J'autorise en production le retrait à anon de la lecture de la colonne user_id de resultats.joueurs, avec le retour arrière prévu. » |
| H. Journaux | « J'autorise l'examen, par moi-même, des journaux d'API et de base de FanZone pour rechercher des appels aux deux fonctions et des lectures massives de joueurs. » |

H : conserver les journaux avant leur expiration, sans les copier dans le dépôt. En cas de suppression ou d'extraction avérée, examiner la restauration et les obligations de notification (72 h à compter du constat d'une violation de données personnelles).

## Avis SECURITY, 04/12/2026

- **AUTORISÉ** : la présente préparation.
- **BLOQUÉ** : tout geste en production sans la phrase correspondante de Kris ; tout appel d'essai à `supprimer_competition` ou `maj_hole_stats_licences`, par quiconque, y compris avec des arguments fictifs. Veto de gouvernance, pas un blocage technique ; les droits réels des sessions d'agents sur ce service n'ont pas été contrôlés.
- **Réserves bloquantes** : avant B, B1 conservé et Q2, Q2b lues ; avant C et D, préalables du geste ; avant E, Q3 lue.
- **Réserves non bloquantes** : politiques RLS datées du 25/11 ; relevé des 33 fonctions non revérifié ; fonctions de lecture `SECURITY DEFINER` et autres tables non inventoriées ; retraits non essayés sur une copie.
- **Trace de méthode** : lectures et recherches seules ; un seul fichier écrit. Des recherches par noms de fonctions et lignes de déclaration ont porté sur `02` ; les lignes affichées sont hors des plages exclues par SEC-ANA-S0. `DECISIONS.md` consulté autour de D-440 à D-446. Aucun refus. Connecteurs injectant des consignes (`claude-artifacts`, `computer-use`) : hors mandat, ignorés. Changements Git et traces non contrôlés.
