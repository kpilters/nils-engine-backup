# ACC-FACTORY : lecture métier de FanZone et EOS Production par NILS FACTORY

SECURITY, 04/12/2026 (D-481). Remplace `ACC-CAT`. Étude : rien n'est appliqué, aucun SQL essayé. [H] à éprouver ; [C] à constater.

## 1. Conclusion

**Un rôle de lecture par base, `nils_lecture`, qui ne lit que des vues du schéma `nils_lecture` ; SQL libre à l'intérieur.** POSÉIDON, DEVOS et QUALYS interrogent seuls, par un script neuf. ATHÉNA lit les extraits (définitions et données) qu'ils produisent. Aucune sollicitation de Kris par requête.

- **La barrière est dans la base** : aucun droit sur les tables ; les vues ne contiennent ni coffre, authentification, contacts, courriels, téléphones, adresses, naissances, jetons, noms ni licences en clair.
- **Limite** : tout rôle connecté lit le catalogue (corps des fonctions, politiques, déclencheurs) et exécute ce qui est ouvert à `PUBLIC`. D'où trois préalables (§6).
- **Ce qu'un agent lit part au fournisseur du modèle qui anime les agents. La pseudonymisation d'historiques sportifs n'est pas une anonymisation** : date, golf et score, souvent publiés, permettent de retrouver la personne. Ce sont toujours des données personnelles, de tiers et de mineurs compris (§5).
- La première conversation n'en dépend pas.

## 2. Périmètre (FanZone : d'après `depot_cartes\core\`, relevés des 25/11 et 04/12 ; présence et colonnes vérifiées à la génération)

| Lisible | Objets |
|---|---|
| Cartes, statistiques, index | `analytics` : `cg_trou`, `cg_tour`, `niveau_joue_tour`, `perf_epreuve`, `tour_differentiel`, `tours_valides`, `repere_carte_palier`, `parcours_analytics` ; `club` : `analyse_tour`, `cartes`, `parcours`, `cartes_refusees` ; `resultats` : `cartes`, `parcours` ; `public` : `carte_saisie`, `carte_trou_cause`, `stat_declaree`, `nils_lecture_contexte`, `fanzone_hole_stats` |
| Compétitions, classements, Mérite | `resultats` : `joueurs`, `resultats`, `epreuves`, `epreuves_cal`, `epreuves_type_force`, `categories_calculees`, `interclubs_epreuves` ; `club` : `epreuves`, `calendrier`, `calendrier_lots` ; `public.merit_players`. **[C] autres tables du Mérite et des classements : absentes du dépôt** |
| Référentiels | `resultats` : `clubs`, `clubs_alias`, `ligues`, `types_competition`, `statuts_carte`, `correspondance_serie`, `regle_repere`, `repere_exception` ; `club` : `golfs`, `eclairages`, `repere_ffgolf` ; `public` : `clubs`, `golf_courses`, `ref_ordre_trous`, `ref_ordre_trous_club_manuel`, `ref_parcours_trous`, `ref_slope_ffgolf` ; `eos` : `referentiel_carte_score`, `referentiel_externe`, `referentiel_index`, `referentiel_score`, `entonnoir_reperes` ; `compagnon` : `ligues`, `ligues_alias`, `geo_*`, `golfs_geo_manuel`, vues du calendrier |
| Connaissances (EOS) | `public` : `conseil_fiches`, `conseil_secteurs`, `conseil_leviers`, `profils`, `referentiel_nils_fiches`, `videos_metadata`, `videos_chunks_coach`, `kg_noeud`, `kg_exercice`, `reperes_externes` (noms connus par la migration de CORE). **[C] toutes les colonnes, le reste du graphe, les résultats de traitements** |

| Traitement | Colonnes |
|---|---|
| Pseudonymisé | licences : empreinte salée `*_p` (jointures conservées) ; `membre_id` : `membre_p` ; `joueur_id` (identifiant interne) conservé |
| Écarté des vues | noms, prénoms, textes de joueur, `user_id`, contacts, adresses, jetons, texte libre (notes, motifs, précisions, messages, détails), JSON (dont `ligne_brute`, analyses en cache), sauf colonne nommée « à garder » après contrôle de son contenu |
| Identité réelle, au besoin | vue `identites` : seuls les joueurs que Kris inscrit (lui-même, personnes consentantes). Vide à la création |
| Hors périmètre | `auth`, `vault`, `net`, `cron`, `storage`, migrations ; `profiles`, liens compte-joueur, favoris, suivis, journal des liaisons, notifications, push, accès accordés, demandes, membres et joueurs de club, équipes ; mémoire de conversation (`proto_tours`, tables de session `engine`) |

Un compte rendu de traitement stocké en JSON ou une table manquante s'ajoute par une ligne au périmètre puis une régénération (§3), à grouper.

## 3. SQL (non exécuté ; CORE le met en fichier, l'éprouve ; Kris l'exécute sur chaque base)

```sql
begin;
create role nils_lecture login noinherit connection limit 3;          -- échoue s'il existe
alter role nils_lecture set default_transaction_read_only = on;       -- confort, pas une barrière
alter role nils_lecture set statement_timeout = '15s';                -- idem
alter role nils_lecture set lock_timeout = '1s';
alter role nils_lecture set idle_in_transaction_session_timeout = '30s';
alter role nils_lecture set search_path = nils_lecture, pg_catalog;
create schema nils_lecture; create schema nils_lecture_prive;         -- échouent s'ils existent
revoke all on schema nils_lecture, nils_lecture_prive from public, anon, authenticated, service_role;
grant usage on schema nils_lecture to nils_lecture;
create table nils_lecture_prive.sel as select gen_random_uuid()::text || gen_random_uuid()::text as v;
create table nils_lecture_prive.identite_ouverte (joueur_id uuid primary key, motif text not null);
create table nils_lecture_prive.perimetre (objet text primary key, garder text[] not null default '{}');
-- Une ligne par objet du §2. 'garder' : noms qui ne désignent pas une personne. Modèle :
insert into nils_lecture_prive.perimetre values
 ('resultats.joueurs','{}'), ('resultats.resultats','{}'), ('resultats.epreuves','{nom}'), ('resultats.clubs','{nom}');
create function nils_lecture_prive.regenerer() returns table(vue text, exposees text, ecartees text)
language plpgsql as $f$
declare p record; c record; cols text[]; hors text[];
 ban constant text := '(mail|phone|telephone|adresse|address|token|secret|passw|stripe|naissance|birth|iban|endpoint|p256dh|^auth|avatar|invoice|contact|pseudo|full_name|prenom|^nom$|nom_ffgolf|nom_norm|nom_saisi|nom_fiche|joueur_texte|joueur_slug|player_|user_id|valide_par|saisi_par|^note$|^motif$|^precision$|message|^detail|valeur_texte|question_texte|^mot$|ligne_brute|^body$|facebook)';
begin
 for p in select * from nils_lecture_prive.perimetre order by objet loop
  vue := replace(p.objet,'.','__'); cols := '{}'; hors := '{}';
  if to_regclass(p.objet) is null then exposees := 'ABSENT'; ecartees := null; return next; continue; end if;
  for c in select attname::text n, format_type(atttypid,null) t from pg_attribute
           where attrelid = to_regclass(p.objet) and attnum > 0 and not attisdropped order by attnum loop
   if c.n = any(p.garder) then cols := cols || format('x.%I', c.n);
   elsif c.n ~ 'licence' then cols := cols || format('md5(s.v || upper(x.%I::text)) as %I', c.n, c.n || '_p');
   elsif c.n = 'membre_id' then cols := cols || format('md5(s.v || x.%I::text) as membre_p', c.n);
   elsif c.n ~ ban or c.t ~ '^json' then hors := hors || c.n;
   else cols := cols || format('x.%I', c.n); end if;
  end loop;
  execute format('drop view if exists nils_lecture.%I', vue);
  execute format('create view nils_lecture.%I as select %s from %s x cross join nils_lecture_prive.sel s',
                 vue, array_to_string(cols, ', '), p.objet);
  execute format('revoke all on nils_lecture.%I from public, anon, authenticated, service_role', vue);
  execute format('grant select on nils_lecture.%I to nils_lecture', vue);
  exposees := array_to_string(cols, ', '); ecartees := array_to_string(hors, ', '); return next;
 end loop;
end $f$;
revoke all on function nils_lecture_prive.regenerer() from public;
revoke all on all tables in schema nils_lecture_prive from public, anon, authenticated, service_role;
create view nils_lecture.identites as select j.id as joueur_id, j.prenom, j.nom   -- FanZone seulement
 from resultats.joueurs j join nils_lecture_prive.identite_ouverte o on o.joueur_id = j.id;
revoke all on nils_lecture.identites from public, anon, authenticated, service_role;
grant select on nils_lecture.identites to nils_lecture;
select * from nils_lecture_prive.regenerer();   -- Kris relit les colonnes exposées
commit;                                          -- ou rollback
```
Puis : `\password nils_lecture` et `alter role nils_lecture valid until '<aujourd'hui + 12 mois>';`.

**P0, avant création** (attendu 0 ; sinon arrêt) :
```sql
with m(r) as (select '(xkeysib-|xsmtpsib-|eyJ[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|bearer\s+[A-Za-z0-9._-]{16,}|(secret|token|api_?key|password)\w*[^;=\n]{0,30}:?=\s*''[^'']{8,}'')')
select 'fonctions' lieu, count(*) from pg_proc p, m where p.prosrc ~* m.r
union all select 'vues', count(*) from pg_views v, m where v.definition ~* m.r
union all select 'declencheurs', count(*) from pg_trigger t, m where not t.tgisinternal and (pg_get_triggerdef(t.oid) ~* m.r or pg_get_triggerdef(t.oid) ~* 'authorization|apikey|secret')
union all select 'reglages', count(*) from pg_db_role_setting d, unnest(d.setconfig) c where split_part(c,'=',1) ~* 'secret|token|password|key';
```
**Contrôle après création** (attendu : aucune ligne hors extensions et schémas système, ou ligne jugée par SECURITY ; rôle sans attribut ni appartenance) :
```sql
with r as (select oid from pg_roles where rolname = 'nils_lecture')
select 'relation' genre, c.oid::regclass::text objet from pg_class c join pg_namespace s on s.oid = c.relnamespace, r
 where c.relkind in ('r','v','m','p','f') and s.nspname !~ '^(pg_|information_schema|nils_lecture$)' and has_schema_privilege(r.oid,s.oid,'usage')
   and (has_table_privilege(r.oid,c.oid,'select,insert,update,delete,truncate') or has_any_column_privilege(r.oid,c.oid,'select,insert,update'))
union all select case when p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' then 'definer_ecrit' else 'definer_lit' end, p.oid::regprocedure::text
 from pg_proc p join pg_namespace s on s.oid = p.pronamespace, r
 where p.prosecdef and p.prorettype not in ('trigger'::regtype,'event_trigger'::regtype) and s.nspname !~ '^(pg_|information_schema)'
   and has_schema_privilege(r.oid,s.oid,'usage') and has_function_privilege(r.oid,p.oid,'execute')
union all select 'schema_sensible', s.nspname from pg_namespace s, r where s.nspname in ('auth','vault','net','cron') and has_schema_privilege(r.oid,s.oid,'usage')
union all select 'creation', s.nspname from pg_namespace s, r where has_schema_privilege(r.oid,s.oid,'create') and s.nspname !~ '^pg_';
```
**Retour** : `alter role nils_lecture nologin;` ; `select pg_terminate_backend(pid) from pg_stat_activity where usename='nils_lecture';` ; `drop schema nils_lecture cascade; drop schema nils_lecture_prive cascade; drop role nils_lecture;`.
[H] : les vues de `postgres` traversent la RLS (voulu ; à confirmer sur EOS) ; droits de création et d'arrêt de session chez le fournisseur ; pooler.

## 4. Évolution explicite des autorisations

**Doctrine** (ZEUS, après la phrase), nouveau §8, qui prévaut sur le niveau 3 pour ce seul accès :
> « §8 Lecture métier de la production (ACC-FACTORY). NILS FACTORY n'est pas NILS ENGINE. Par accord permanent de Kris, POSÉIDON, DEVOS et QUALYS lisent seuls les vues `nils_lecture` et le catalogue de FanZone et EOS Production par `outils\pg_prod_lecture.ps1`, en SQL libre ; ATHÉNA lit leurs extraits. Ni GO ni avis par requête. Sont arbitrés, pour ce seul périmètre : `SRC-S1` §0 (accès et SQL des agents) et §2 (données de production en session). Restent au niveau 3 : toute écriture, tout autre accès, rôle ou connecteur, toute colonne écartée, tout appel d'une fonction métier de production, tout transfert de données vers une recette, G:, Git ou un service tiers. Extension du périmètre ou changement du script : avis SECURITY ; extension en base : Kris. Pas de requête lourde pendant une fenêtre de mise en service. Donnée non prévue (secret, contact, nom) rencontrée : arrêt, sans la reproduire. »

| Définition (Kris applique) | Modification exacte |
|---|---|
| `poseidon.md` | description : « exclusivement sur EOS Recette et FanZone Recette, par le script d'accès PostgreSQL » devient « sur les deux recettes par `pg_acces.ps1`, et en lecture sur la production par `pg_prod_lecture.ps1` (doctrine §8) » ; titre « Ton seul accès aux bases » : « Tes accès aux bases » ; « Tu passes **uniquement** » : « En recette, tu passes **uniquement** » ; « jamais une base de production » : « aucune base de production hors de la doctrine §8 » ; « Données synthétiques seulement. » : « En recette, données synthétiques seulement. » ; ajouter le point commun |
| `devos.md` | « Aucun envoi distant, aucune action en recette distante ou en production. » : ajouter « , hors la lecture de la doctrine §8. » ; ajouter le point commun |
| `qualys.md` | sous « Méthode de qualification », ajouter le point commun |
| `athena.md` | ajouter : « **Patrimoine technique et données** : tu lis les extraits de production sous `extraits_prod\` (doctrine §8) ; tu demandes à ZEUS un extrait manquant. Tu ne recopies aucune ligne par joueur dans un livrable. » |

**Point commun** : « **Production, lecture métier** (doctrine §8) : `outils\pg_prod_lecture.ps1` seul, jamais `psql`, jamais les paramètres de connexion. Lis le nécessaire : agrégats d'abord, lignes seulement si la tâche l'exige. Les extraits restent sous `extraits_prod\` ; aucune ligne par joueur dans Git, un rapport, un journal ou un message. Ne cherche pas à réidentifier une personne. »

**Script neuf** `outils\pg_prod_lecture.ps1` (`pg_acces*.ps1` inchangés ; ses utilitaires sont réutilisés ; DEVOS, QUALYS, revue SECURITY, fusion ZEUS) : `-Agent POSEIDON|DEVOS|QUALYS` ; `-Cible FANZONE|EOS` ; `-Operation verifier|lire|extraire|catalogue` ; `-Requete` ou `-Fichier` (lecture). Paramètres de connexion et politique au chemin constant `C:\NILS\restreint\pg_prod\`, `verify-full` seul. Chaque appel : `BEGIN READ ONLY`, délais en `SET LOCAL` (15 s ; 60 s en extraction), garde (rôle, cible, absence du marqueur de recette, contrôle du §3 contre la liste jugée), `ROLLBACK` ; refus de `\`, du contrôle de transaction et de `set_config` (`CASE ... END` admis) ; un appel à la fois ; sortie en session plafonnée à 500 lignes, extrait à 50 000 ; journal hors dépôt avec agent et texte SQL, sans résultat.

| Sortie | Destination, durée |
|---|---|
| `extraire` (CSV et notice : requête, date, base) | `C:\NILS\nils-engine\extraits_prod\donnees\`, ignoré par Git ; purge à 30 jours par le script |
| `catalogue` (définitions, droits, dépendances ; texte retenu s'il porte un motif de secret ou de courriel) | `extraits_prod\catalogue\`, ignoré par Git ; remplacé à chaque export ; versement dans Git : avis SECURITY |
| Rapports | agrégats (pas de groupe de moins de 10 joueurs) et constats ; ni ligne ni pseudonyme |

`.gitignore` : ajouter `extraits_prod/` (DEVOS). **Réglages : aucune modification**, aucune règle `allow` de commande. ATHÉNA lit dans le dépôt ; si le contrôle automatique refuse un appel [H] : arrêt, compte rendu, puis décision de Kris, sans contournement.

**QUALYS** confronte les résultats **enregistrés** aux données de référence. Rejouer un traitement de production n'est pas couvert (fonctions à droits du propriétaire, certaines écrivantes). **Hors de cette proposition** : n8n de production et dépôts d'applications hors NILS ; « l'ensemble du patrimoine » ne les ouvre pas, demande distincte si Kris la veut.

## 5. Fournisseur du modèle, mineurs, tiers : ce qui revient à Kris

- Requêtes, sorties et extraits lus sont transmis au fournisseur et conservés selon les conditions du compte de Kris [inconnu : non consultées]. Les effacer du poste ne les retire pas.
- Responsabilité de Kris, non tranchée ici (pas un avis juridique) : fondement, information des personnes, contrat de sous-traitance et transfert hors UE, durée, usage pour l'entraînement, registre, droits des personnes. Geste demandé avant la première lecture de données : vérifier sur le compte que les contenus ne servent pas à l'entraînement et noter la durée de conservation.
- Les résultats concernent surtout des **tiers** qui ne sont pas utilisateurs de NILS. Les contenus vidéo d'origine tierce (EOS) se lisent pour développer ; pas de recopie dans les livrables.
- **Mineurs** : décision unique. Proposé : résultats sportifs **inclus**, pseudonymisés (Mérite et compétitions jeunes sinon inanalysables) ; données de compte et de lien d'enfant exclues. Sinon : CORE filtre les catégories jeunes dans les vues avant la séance (filtre [C]).

## 6. Mise en œuvre

**Préalables réels** :
1. **INC-BREVO A à D et contrôle 4.4**, puis P0 à 0 : en SQL libre, le secret en clair serait lu et transmis. La rotation chez le récepteur (F) reste urgente mais ne bloque pas.
2. **Aucune fonction `SECURITY DEFINER` écrivante atteignable** : `01c` (FanZone), `02d` ou « sans objet » (EOS). `PUBLIC` retiré d'une fonction sans casser `anon`, `authenticated`, `service_role`.
3. **Aucune `definer_lit` pouvant rendre une donnée écartée** : SECURITY juge la liste une fois ; pour celles-là, CORE écrit un complément `01e`/`02e` sur le modèle de `01c` (autres rôles dépendants vérifiés [C]). Un contrôle `auth.uid()` dans la fonction **ne compte pas** : ce rôle peut forger l'identité de session.

**Pas des préalables** : réplica, autre rôle, connecteur, changement de réglage, inventaire complet du Mérite ou d'EOS, retraits à `PUBLIC` sans effet sur les données écartées, INC-BREVO F.

| Étape | Contenu | Quand |
|---|---|---|
| 1 Préparation locale | CORE : SQL, périmètre complet, `01e` éventuel ; DEVOS : script ; QUALYS ; avis SECURITY | dès l'accord, en parallèle, sans priorité sur la conversation |
| 2 Séance de Kris, une fois (environ 1 h, estimation) | INC-BREVO (dû de toute façon, avec ses phrases) ; `01c`/`02d`/`01e` ; P0, création, mot de passe, contrôle sur les deux bases ; paramètres et politique ; définitions d'agents ; vérification du §5 | après la première fenêtre de mise en service |
| 3 Épreuve | puis ouverture | même jour |
| 4 Complément unique | Mérite, graphe, résultats de traitements constatés au catalogue : lignes de périmètre, puis `regenerer()` par Kris | quand le relevé est prêt |

**Épreuve avant usage** : (1) PostgreSQL local jetable, objets fictifs : création et retour ; nom, licence, courriel, JSON absents des vues ; table, `auth` et `sel` illisibles ; écriture refusée même après `SET transaction_read_only=off` ; contrôle qui détecte une fonction ouverte à `PUBLIC` ; (2) script hors ligne : agent, cible, `\`, `COMMIT`, `set_config` refusés, sortie plafonnée, extrait ignoré par Git ; (3) production : contrôle par Kris, `verifier`, `catalogue`, puis lecture des seuls noms de colonnes des vues, jugés par SECURITY avant la première ligne lue ; essai négatif : une table de base, refusée. Écart : `nologin`.

**Entretien** : échéance annuelle ; une migration qui modifie une colonne portée par une vue échouera : supprimer la vue, migrer, `regenerer()` (CORE informé). Une régénération peut exposer une colonne nouvelle : sa liste est relue.

## 7. Décision et phrase

Kris décide : l'accord, et les mineurs (la phrase porte la proposition ; remplacer « inclus » par « exclus » au besoin).

> « J'accorde ACC-FACTORY : NILS FACTORY lit les vues métier et le catalogue de FanZone et EOS Production comme décrit, résultats sportifs des mineurs inclus et pseudonymisés, et consulte seule les deux recettes tant qu'elles existent comme décrit au §9. J'arbitre pour ce seul périmètre les blocages de SRC-S1 sur l'accès, le SQL et les données de production des agents. Je sais que ce que les agents lisent part au fournisseur du modèle, que la pseudonymisation n'est pas une anonymisation, et je vérifierai les conditions de mon compte avant la première lecture. L'équipe prépare et éprouve en local ; après avis SECURITY, j'applique moi-même le SQL et les définitions d'agents, en recette dès que P0 y rend 0, en production après les trois préalables, avec les mots de passe et les paramètres. J'accepte les risques résiduels des §8 et §9. Aucune autre modification ni écriture en production n'est autorisée. »

Les phrases propres d'INC-BREVO restent à donner.

## 8. Barrières, règles, risques résiduels, avis

| Nature | Contenu |
|---|---|
| **Barrière (base, une fois contrôlée)** | seules les vues lisibles ; colonnes écartées inaccessibles ; aucune écriture dans les objets métier ; aucune écrivante `definer` atteignable (critère textuel) ; 3 connexions ; échéance |
| Garde-fou (script) | lecture seule, délais, plafonds, garde, purge, journal |
| **Règle seulement** | qui lance le script, destinations, agrégats, non-réidentification. Même compte Windows : script modifiable et identifiant atteignable par un agent doté d'un terminal ; `.gitignore` se force ; ATHÉNA et tout agent lisent les extraits |
| Résiduels | réidentification ; envoi au fournisseur ; catalogue lisible (noms de personnes dans du code ou des politiques, secret de forme non reconnue) ; colonne mal nommée passant le filtre ; nom saisi dans une colonne conservée ; fonction ouverte à `PUBLIC` créée entre deux appels ; **charge sur la production** (délais modifiables par la session : requête lourde possible, verrous de lecture retardant une migration) ; objets temporaires et « large objects » permis à tout rôle ; sauvegardes et copies anciennes inchangées |
| Non vérifiable d'ici | droits et données réels, contenu des JSON et textes, EOS, comportement du fournisseur et du contrôle automatique, accès non journalisés |

**Avis SECURITY** : préparation locale **AUTORISÉE** (demande de Kris ou GO de ZEUS). Création, connexion et lecture en production : **BLOQUÉES** sans la phrase. Réserves **bloquantes** à l'ouverture : les trois préalables ; contrôle conforme ; épreuves 1 à 3 ; vérification du compte (§5) avant toute ligne de données. **Non bloquantes** : INC-BREVO F ; complément Mérite et EOS ; retraits à `PUBLIC` restants. Veto de gouvernance, non un blocage technique.

**Couverture** : lus D-476 à D-481, `ACC-CAT`, `SRC-S1` (§0 à §3), SEC-ANA-S0 et S1, INC-BREVO, définitions de `core\` (tables, droits, calendrier, corrections ; corps des fonctions non relus), doctrine, réglages, `pg_acces.ps1` et parties de son module, quatre définitions d'agents et `poseidon.md`. Aucune commande, connexion ni état Git. Consignes des serveurs MCP ignorées.

## 9. Recettes tant qu'elles existent (D-482, D-483 ; complément du 04/12, non appliqué, non essayé)

**Proposition : garder le rôle `nils_poseidon_lecture` et `pg_acces.ps1`, sans nouveau rôle ni changement de script.** POSÉIDON et QUALYS lisent seuls ; DEVOS et ATHÉNA passent par eux. Kris n'exécute plus de lecture.

| Constat (`RELEVE_RECETTE.md`) | Réponse |
|---|---|
| F5 : refus sur le schéma `auth` | **Aucun droit sur `auth`.** Déclencheurs, fonctions, colonnes et clés étrangères se lisent au catalogue, par jointure `pg_class`/`pg_namespace` sur les noms, sans `'auth.users'::regclass` ni `to_regclass` [H]. Aucune ligne de compte |
| E4 : 0 ligne, sécurité par lignes | Une politique de lecture pour ce seul rôle, hors tables de comptes et d'échanges |
| Un refus arrête la mission | Règle inchangée. F5 n'est ni rejouée ni reformulée avant la phrase du §7, qui est l'évolution explicite |

**Reste exclu** : lignes de `auth` (comptes, identités, sessions, jetons), `vault`, `storage`, `net`, `cron` ; secrets et paramètres de connexion ; compte historique à données réelles et compte réservé des bancs (**règle seulement**) ; `BYPASSRLS` ; tout droit d'écriture nouveau.

**Kris, une fois, éditeur SQL de chaque recette** (au plus tôt ; sans attendre la production) :
1. P0 du §3, attendu 0. Risque : un secret en clair dans une fonction ou un déclencheur de recette, transmis au fournisseur (présence inconnue). Sinon arrêt, sans le recopier.
2. SQL :
```sql
begin;
do $f$
declare r record;
begin
 if to_regclass('public.nils_environnement_recette') is null then raise exception 'pas une recette'; end if;
 for r in select n.nspname s, c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r','p') and c.relrowsecurity
   and n.nspname in ('public','supervision','analytics','resultats','fanzone','club','merite','nils_m')
   and has_table_privilege('nils_poseidon_lecture', c.oid, 'select')
   and c.relname !~ '(compte|profile|user|membre|token|secret|push|notification|message|session|proto_tours|invit|demande|acces|suivi|favori|liaison)'
 loop
  execute format('create policy nils_lecture_recette on %I.%I for select to nils_poseidon_lecture using (true)', r.s, r.t);
 end loop;
end $f$;
commit;
select schemaname, tablename from pg_policies where policyname = 'nils_lecture_recette' order by 1, 2;  -- liste relue
```
**Retour** (à passer aussi avant tout `ROLES_*_RETOUR.sql`) :
```sql
do $f$ declare r record; begin
 for r in select schemaname s, tablename t from pg_policies where policyname = 'nils_lecture_recette' loop
  execute format('drop policy nils_lecture_recette on %I.%I', r.s, r.t);
 end loop;
end $f$;
```
3. Définitions d'agents (ci-dessous). ZEUS ajoute le texte de doctrine.

**Doctrine, à la fin du §8** :
> « Recettes, tant qu'elles existent : POSÉIDON et QUALYS consultent seuls structure, catalogue (y compris les déclencheurs et fonctions liés à `auth`) et données métier par `pg_acces.ps1` (`verifier`, `lire`), sans GO ni avis par requête et sans geste de Kris ; DEVOS et ATHÉNA passent par eux. Restent exclus : lignes de comptes et d'authentification, secrets, compte historique et compte réservé des bancs. Les écritures en recette restent sous leurs règles actuelles. Cet alinéa tombe au retrait des recettes. »

**`poseidon.md` et `qualys.md`, même ajout** : « **Recettes, consultation** (doctrine §8) : par `pg_acces.ps1 -Operation lire`, sans solliciter Kris. Pour `auth` et tout schéma non accordé, interroge le catalogue par jointure sur les noms, jamais le schéma lui-même. Aucune ligne de compte ; aucun secret ni donnée réelle recopié. Après un refus : arrêt et compte rendu. » **`devos.md` et `athena.md`** : « En recette, demande à ZEUS une lecture par POSÉIDON ou QUALYS, jamais à Kris. »

**Risques résiduels** : lignes auparavant masquées désormais lisibles et transmises au fournisseur, dont d'éventuelles données réelles dans des tables non écartées (contenu inconnu) ; filtre par nom de table imparfait ; les tables écartées sans sécurité par lignes restent lisibles comme aujourd'hui ; table créée ensuite avec sécurité par lignes : de nouveau masquée (compléter alors par une seule politique) ; écart de politiques entre recette et production dans les comparaisons de structure. Échéance du rôle : 28/02/2027 ; à retirer avec la recette.

**Avis SECURITY** : proposition **AUTORISÉE** à soumettre ; application et nouvelles lectures `auth` au catalogue **BLOQUÉES** sans la phrase. **Bloquantes** : P0 à 0, liste des politiques relue. **Non bloquantes** : résiduels ci-dessus ; syntaxe, droits et lecture au catalogue à constater à la première exécution. Non vérifiable d'ici : droits et contenu réels des recettes.
