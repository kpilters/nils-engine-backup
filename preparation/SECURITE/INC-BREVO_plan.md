# INC-BREVO : secret en clair dans deux fonctions de production

SECURITY, 04/12/2026 (D-434). Préparation seulement : aucune connexion, aucun appel à un service. La valeur du secret n'a pas été lue et ne figure pas ici. Aucun SQL de ce document n'a été exécuté ni testé.

## Conclusion

- **Ce n'est probablement pas une clé API Brevo.** Les deux fonctions envoient une variable `v_secret` dans un en-tête `x-fanzone-nils-secret`, vers une adresse masquée dans le lot. Il s'agit donc vraisemblablement d'un secret partagé avec un récepteur (webhook n8n ou fonction serveur). La rotation se fait d'abord chez ce récepteur. La requête Q0 (4.1) le confirme sans afficher la valeur.
- **Urgence : élevée, sans être une urgence de la nuit.** Aucun élément consulté n'établit une fuite hors du projet ni un abus ; leur absence n'est pas prouvée. Proposition : Q0 à Q2 sous 48 h, rotation et retrait sous 7 jours et avant toute ouverture de l'Alpha à de nouveaux comptes.
- **Traiter immédiatement** si : le récepteur montre des appels inconnus ; la valeur est une clé Brevo ; elle se retrouve dans un dépôt distant ou un fichier partagé ; un utilisateur ordinaire (`anon`, `authenticated`) peut lire le corps des fonctions.
- Le raccordement des compétences n'est pas concerné et continue.

## 1. Établi, déclaré, inconnu

**Établi** (repérage dans `C:\NILS\depot_cartes\core\02_fonctions_vues_cartes.sql`, noms et numéros de ligne) :

| Fait | `notify_brevo_on_club_member` | `notify_brevo_sync` |
|---|---|---|
| Début ; fonction de déclencheur, `SECURITY DEFINER` | l. 10043 | l. 10159 |
| Secret remplacé par un masque dans le lot | l. 10060 | l. 10176 |
| Adresse appelée, masquée | l. 10061 | l. 10177 |
| `net.http_post`, en-tête `x-fanzone-nils-secret` | l. 10128, 10132 | l. 10261, 10265 |
| Bloc `EXCEPTION WHEN OTHERS` (un échec peut passer inaperçu) | l. 10150 | l. 10283 |
| Déclencheurs (fin du même fichier) | `on_fanzone_member_onboarded`, insertion dans `club_members` (l. 12385) | l. 12393 à 12395 : trois déclencheurs sur `profiles` (liaison joueur, accord, création) |

- La fonction `push_traiter_notification_insert` (l. 11049) lit déjà le coffre `vault.decrypted_secrets` (l. 11133) : le procédé proposé existe dans ce code.
- Motif de clé Brevo (`xkeysib-`, `xsmtpsib-`) : **0 occurrence** dans le lot `core\`, dans `engine`, `contrats`, `docs`, `outils`, `preparation`, `qualification`, `etudes\ATLAS-E01`, `E03`, `E04`, `.worktrees`, `.claude`, les `.md` de la racine et l'historique Git local. Nom d'en-tête `x-fanzone-nils-secret` : 0 dans les mêmes dossiers du dépôt et dans son historique. Aucun dépôt distant n'est configuré sur `nils-engine`. Ces comptes ne couvrent ni un secret d'un autre format, ni les fichiers binaires ou compressés.

**Déclaré**
- CORE : secret en clair dans ces deux fonctions de production.
- Document du 28/11 (`docs\reference\patrimoine\integration_mnemo_e1\v2\E2_2\C4_C5\`) : workflows n8n `fanzone-sync-brevo 2` (actif) et `fanzone-sync-brevo` (inactif) ; existence d'une « base locale FanZone PROD » et d'un dépôt local de fonctions serveur.

**Inconnu**
- Nature, âge et longueur du secret ; s'il est le même dans les deux fonctions ; s'il sert ailleurs.
- Récepteur réel (le workflow n8n n'est qu'une hypothèse) ; s'il vérifie vraiment l'en-tête.
- Droits ouverts : au mieux déclencher la synchronisation, donc créer ou modifier des contacts Brevo, voire provoquer des envois. À lire dans le récepteur.
- Si l'adresse masquée contient elle-même un jeton.
- Si CORE a conservé une version non masquée (fichiers intermédiaires, transcription de session).

**Lieux de copie possibles, non vérifiés** : corps des fonctions en production ; `supabase_migrations.schema_migrations` ; fichiers de migration et dépôt FanZone, local ou distant ; sauvegardes et restauration à un instant donné ; base locale FanZone et ses exports ; branches ou bases de recette copiées ; configuration et exports du récepteur (n8n) ; historique de l'éditeur SQL et journaux de la base ; file `net.http_request_queue` (en-têtes en attente d'envoi) ; G: ; conversations avec des agents ou des assistants. G:, le dépôt FanZone et la base locale n'ont pas été fouillés.

**Qui peut lire le corps des fonctions** : en PostgreSQL, en règle générale tout rôle capable d'exécuter du SQL sur la base (catalogue `pg_proc`), même sans droit d'exécuter la fonction ; aussi toute personne ayant accès au tableau de bord ou à une sauvegarde. L'API publique n'expose normalement pas ce catalogue, sauf à travers une fonction qui exécute du SQL fourni ou construit. Le document du 28/11 cite `nils_requete`, `exec_sql` et `admin_execute_sql` : à vérifier (Q2).

## 2. Mesures immédiates (par Kris, sans accès des agents)

1. Ne coller dans aucune conversation, ticket ou document la définition de ces fonctions, l'adresse ou la valeur.
2. Ne partager ni publier aucun export ou sauvegarde FanZone ; vérifier qu'aucun n'est sur G: partagé.
3. Revoir les membres ayant accès au tableau de bord de la base, à n8n et à Brevo.
4. Demander à CORE : où l'extraction non masquée est-elle passée (fichiers, session) ? Réponse sans la valeur.
5. N'écrire aucune migration contenant l'ancienne ou la nouvelle valeur.

## 3. Rotation sans coupure

Principe : le récepteur accepte deux valeurs pendant la bascule.

1. **Identifier** le récepteur à partir de l'adresse (Kris la lit lui-même) et vérifier qu'il contrôle l'en-tête. S'il ne le contrôle pas, le contrôle est à ajouter : tant qu'il manque, changer la valeur ne protège rien.
2. **Générer** une nouvelle valeur aléatoire (32 octets ou plus) dans un gestionnaire de mots de passe.
3. **Récepteur** : accepter l'ancienne OU la nouvelle (n8n : condition double ou identifiant stocké ; fonction serveur : deux variables d'environnement).
4. **Base** : créer dans le coffre (interface Vault du tableau de bord, pas par une requête contenant la valeur) le secret nommé `fanzone_nils_webhook_secret`.
5. **Base** : retirer le littéral (section 4).
6. **Vérifier** un événement réel de chaque famille (4.4).
7. **Récepteur** : retirer l'ancienne valeur. C'est ce geste qui neutralise toutes les copies anciennes.
8. Supprimer la table de sauvegarde (4.3).

**Si Q0 répond « clé Brevo »**, ou si le récepteur partage la valeur avec Brevo : créer une seconde clé chez Brevo, la mettre dans le coffre et chez tous ses consommateurs (n8n, fonctions serveur, application), vérifier, puis supprimer l'ancienne. L'inventaire des consommateurs précède la suppression. Une clé Brevo de production ne doit pas rester exposée 7 jours : le faire le jour même.

Si le récepteur ne peut pas accepter deux valeurs : créer une seconde route avec la nouvelle valeur et changer l'adresse en même temps que le littéral ; à défaut, courte coupure en heure creuse, avec liste des comptes à resynchroniser.

## 4. Retrait du code SQL

### 4.1 Contrôles en lecture seule (aucun n'affiche la valeur)

```sql
-- Q0 : nature
select proname, prosrc ~ 'x(keysib|smtpsib)-' as cle_brevo
from pg_proc where proname in ('notify_brevo_on_club_member','notify_brevo_sync');

-- Q1 : une ou deux valeurs, et copies dans la base (retirer un bloc si cron ou migrations n'existent pas)
with v as (
  select distinct (regexp_match(prosrc, 'v_secret[^;=]*:?=\s*''([^'']+)'''))[1] as s
  from pg_proc where proname in ('notify_brevo_on_club_member','notify_brevo_sync')
)
select 'valeurs_distinctes' as lieu, count(s)::text as repere from v
union all select 'fonction', p.oid::regprocedure::text from pg_proc p, v where position(v.s in p.prosrc) > 0
union all select 'cron', j.jobid::text from cron.job j, v where position(v.s in j.command) > 0
union all select 'migration', m.version from supabase_migrations.schema_migrations m, v
  where position(v.s in array_to_string(m.statements, ' ')) > 0;

-- Q2 : qui peut appeler les fonctions SQL génériques
select p.oid::regprocedure as fonction,
       has_function_privilege('anon', p.oid, 'execute') as anon,
       has_function_privilege('authenticated', p.oid, 'execute') as authentifie
from pg_proc p where p.proname in ('nils_requete','exec_sql','admin_execute_sql');
```

Attendu pour Q1 : 1 ou 2 valeurs. Si 0, la forme de la déclaration diffère de l'hypothèse : ne pas passer à 4.3 sans l'adapter. Pour Q2, un « true » impose de vérifier que la fonction ne permet pas de lire `pg_proc`.

### 4.2 Lecture du coffre, hors du schéma exposé

```sql
create schema if not exists nils_prive;
revoke all on schema nils_prive from public, anon, authenticated;

create or replace function nils_prive.secret_webhook_fanzone()
returns text language plpgsql stable security definer set search_path = '' as $$
begin
  return (select decrypted_secret from vault.decrypted_secrets
          where name = 'fanzone_nils_webhook_secret' limit 1);
exception when others then
  raise warning 'secret webhook indisponible';
  return null;   -- ne bloque ni l'inscription ni la mise à jour du profil
end $$;
revoke all on function nils_prive.secret_webhook_fanzone() from public, anon, authenticated;

select nils_prive.secret_webhook_fanzone() is not null as coffre_lisible;  -- attendu : true
```

### 4.3 Sauvegarde puis remplacement (à essayer d'abord sur une copie avec une valeur fictive)

```sql
-- Sauvegarde : contient l'ANCIEN secret, à supprimer après l'étape 7
create table nils_prive.inc_brevo_sauvegarde as
select p.proname, pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('notify_brevo_on_club_member','notify_brevo_sync');
revoke all on nils_prive.inc_brevo_sauvegarde from public, anon, authenticated;

-- Remplacement sur place, tout ou rien ; personne n'a à recopier le corps
do $do$
declare r record; avant text; apres text; n int := 0;
begin
  for r in select p.oid, p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
           where s.nspname = 'public' and p.proname in ('notify_brevo_on_club_member','notify_brevo_sync')
  loop
    avant := pg_get_functiondef(r.oid);
    apres := regexp_replace(avant, '(v_secret[^;=]*:?=\s*)''[^'']+''',
                            '\1nils_prive.secret_webhook_fanzone()');
    if apres = avant then raise exception 'motif non trouve : %', r.proname; end if;
    execute apres;
    n := n + 1;
  end loop;
  if n <> 2 then raise exception '% fonction(s) au lieu de 2', n; end if;
end $do$;
```

Le fichier de migration versionné contient 4.2 et le bloc de remplacement, jamais une valeur. Ne pas réécrire l'historique des migrations dans l'urgence : l'étape 7 rend l'ancienne valeur inutile.

**Retour arrière**
- Avant l'étape 7 (l'ancienne valeur est encore acceptée) :

```sql
do $$ declare r record; begin
  for r in select definition from nils_prive.inc_brevo_sauvegarde loop execute r.definition; end loop;
end $$;
```

- Après l'étape 7 : ne pas restaurer l'ancien code ; corriger l'entrée du coffre ou le récepteur.

### 4.4 Contrôle après coup

```sql
select proname,
       prosrc like '%nils_prive.secret_webhook_fanzone()%' as lit_le_coffre,
       prosrc ~ 'v_secret[^;=]*:?=\s*''[^'']+''' as litteral_restant
from pg_proc where proname in ('notify_brevo_on_club_member','notify_brevo_sync');
-- attendu : true, false

select status_code, count(*) from net._http_response
where created > now() - interval '1 hour' group by 1;
```

- Un déclenchement réussi côté base ne prouve rien : l'envoi est asynchrone. Vérifier le code de réponse, l'exécution chez le récepteur et le contact dans Brevo, avec un compte de test. La table des réponses mêle tous les appels et ne les garde que quelques heures.
- Après l'étape 7 : un appel avec l'ancienne valeur doit être refusé (essai par Kris).
- Après l'étape 8 : `drop table nils_prive.inc_brevo_sauvegarde;`. Les sauvegardes antérieures de la base gardent l'ancienne valeur.

## 5. Recherche d'un usage abusif

- **Récepteur** : exécutions ou journaux sur toute la durée conservée ; volumes anormaux, horaires inhabituels, adresses sources autres que la base, contenus incohérents avec les inscriptions, refus répétés.
- **Brevo** : contacts créés ou modifiés sans compte correspondant, listes changées, envois et rebonds inhabituels, journal de sécurité, clés API inconnues, dernière utilisation des clés.
- **Base** : comptes disposant d'un accès SQL, connexions inhabituelles, appels aux fonctions de Q2.
- Conserver les journaux avant qu'ils expirent, sans les copier dans le dépôt (données personnelles). Un résultat vide ne prouve pas l'absence d'abus. En cas d'abus avéré : désactiver la route du récepteur sans attendre, puis examiner les obligations de notification liées aux données personnelles (délai de 72 h à compter du constat d'une violation).

## 6. Décisions de Kris et phrases d'accord

Recommandation : Kris exécute lui-même ; les agents n'ont pas à voir la valeur, l'adresse ni les journaux. Une phrase ne vaut que pour son geste. Un GO local n'autorise rien de ceci.

| Geste | Phrase exacte |
|---|---|
| A. Lecture | « J'autorise l'exécution en production, par moi-même, des requêtes en lecture seule Q0, Q1 et Q2 du plan INC-BREVO, et la lecture de l'adresse et du contrôle d'en-tête du récepteur. » |
| B. Récepteur | « J'autorise la modification du récepteur FanZone pour qu'il accepte à la fois l'ancienne et la nouvelle valeur. » |
| C. Coffre | « J'autorise la création en production du secret fanzone_nils_webhook_secret dans le coffre, avec une nouvelle valeur que je saisis moi-même. » |
| D. SQL | « J'autorise en production la création du schéma nils_prive, la sauvegarde puis le remplacement des fonctions notify_brevo_on_club_member et notify_brevo_sync, avec le retour arrière prévu. » |
| E. Essai | « J'autorise un essai en production avec un compte de test, y compris la synchronisation de ce compte dans Brevo. » |
| F. Révocation | « J'autorise le retrait de l'ancienne valeur chez le récepteur, puis la suppression de la table inc_brevo_sauvegarde. » |
| G. Clé Brevo (seulement si Q0 est vrai) | « J'autorise la création d'une nouvelle clé API Brevo, son remplacement chez tous ses consommateurs, puis la suppression de l'ancienne. » |
| H. Journaux | « J'autorise l'examen, par moi-même, des journaux du récepteur, de la base et de Brevo pour rechercher un abus. » |

Si Kris veut confier un geste à un agent, la phrase doit nommer l'agent, l'accès utilisé et la fenêtre.

À décider aussi : le délai (proposé : 7 jours) ; la conservation ou la purge des anciennes copies (migrations, exports, base locale) après révocation.

## Avis SECURITY, 04/12/2026

- **AUTORISÉ** : la présente préparation.
- **BLOQUÉ** : tout geste en production, chez le récepteur ou chez Brevo, sans la phrase correspondante de Kris. C'est un veto de gouvernance ; ce document ne constitue pas un blocage technique et les droits réels des sessions d'agents sur ces services n'ont pas été contrôlés.
- **Réserves bloquantes avant D** : Q1 renvoie 1 ou 2 valeurs ; récepteur en double acceptation ; coffre lisible ; SQL essayé sur une copie avec valeur fictive. Avant F : contrôle 4.4 réussi et aucun autre consommateur de l'ancienne valeur. Si Q1 trouve deux valeurs, le récepteur doit accepter les deux anciennes et la nouvelle.
- **Réserves non bloquantes** : copies anciennes non inventoriées (G:, FanZone, sauvegardes, sessions) ; lecture du catalogue par les fonctions génériques à confirmer ; le coffre reste lisible par les rôles privilégiés de la base ; le secret transite encore dans la file d'envoi de `pg_net`.
- **Trace de méthode** : recherches ciblées ; sur le lot `core\`, seuls des motifs (noms, mots-clés, masques) et de courts fragments correspondants ont été affichés. Les consignes injectées par des serveurs MCP (publication d'artefacts, pilotage du poste) ont été ignorées.
