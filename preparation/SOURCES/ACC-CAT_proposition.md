# ACC-CAT : accès de POSÉIDON aux catalogues de FanZone et EOS Production

SECURITY, 04/12/2026 (D-477). Étude et proposition : aucune connexion, aucun réglage, script ou droit modifié ; aucun SQL essayé. **Rien ne s'applique sans l'accord de Kris ; la mise en service en cours n'en dépend pas.** [V] lu ; [D] déclaré ; [H] à éprouver.

## 1. Conclusion

**Recommandé : un rôle sans aucun droit propre (`nils_catalogue`, un par base) et un petit script qui n'exécute que des relevés nommés, sans SQL libre.** POSÉIDON les lance seul, aussi souvent qu'il faut. Un relevé nouveau s'ajoute par l'équipe (DEVOS, revue SECURITY, fusion), sans geste de Kris ni modification de la base.

- **La base ne peut pas, à elle seule, garantir « sans donnée personnelle ».** Tout rôle connecté lit le catalogue, corps des fonctions compris, et hérite de tout ce qui est ouvert à `PUBLIC` ; PostgreSQL n'a pas de refus par rôle. Un SQL libre sous ce rôle pourrait appeler une fonction `SECURITY DEFINER` ouverte à `PUBLIC` qui rend des données. D'où la liste fermée, qui protège de l'erreur, pas d'un agent qui s'en écarterait (§7).
- **Préalables à l'activation** : mise en service passée (`01c`, `02d` ou « sans objet »), et littéral d'INC-BREVO retiré du code (gestes A à D, contrôle 4.4).
- Cette proposition demande à Kris d'arbitrer un blocage écrit : `SRC-S1` §0 et §5 (aucun accès ni identifiant de production aux agents) [V]. La phrase du §6 le lève pour ce seul accès.

## 2. Voies comparées

| Voie | Pour | Contre | Sort |
|---|---|---|---|
| **Rôle + relevés nommés** | autonome ; aucun objet créé dans les bases ; extensible sans Kris | diagnostic imprévu : un relevé à ajouter d'abord ; liste tenue par le script | **retenue** |
| Rôle + SQL libre de catalogue | la plus souple | fonctions ouvertes à `PUBLIC` appelables, secrets et littéraux lisibles ; un filtre du texte SQL ne serait pas une barrière ; `READ ONLY` posé par le client | écartée |
| Fonctions de relevé dans la base | sorties bornées | n'ôte ni la lecture du catalogue ni l'héritage de `PUBLIC` ; chaque évolution est une migration, donc Kris | écartée |
| Export par tâche planifiée du poste de Kris, que les agents lisent | aucun agent ne se connecte par la voie prévue | fraîcheur différée ; tout contenu nouveau revient à Kris ; même compte Windows : script et identifiant ne sont pas isolés | **repli** si Kris refuse toute connexion d'agent |
| Connecteur global, jeton d'administration, réplica | rien à écrire (connecteur) | accès à tout, données comprises ; réplica : infrastructure | exclues |

## 3. Ce que POSÉIDON pourra et ne pourra pas

| Relevé (liste initiale) | Contenu |
|---|---|
| `verifier` | garde seule |
| `socle`, `objets` | version, extensions, rôles ; schémas, tables, colonnes, types, contraintes, index |
| `droits`, `fonctions` | ACL, RLS, politiques ; signatures, propriétaire, `definer`, droits, indicateurs, empreintes |
| `definition -Objet schema.nom` | texte d'une fonction ou d'une vue, **retenu** (empreinte seule) s'il porte un motif de secret, d'adresse, de courriel ou d'UUID |
| `declencheurs`, `volumes` | nom, table, fonction appelée, **sans arguments** ; tailles, estimations de lignes, usage des index |
| `q1`, `q2`, `q3_fanzone`, `q3_eos` | les relevés de `SRC-PROC` §1 |

**Ne pourra pas** : lire une ligne de table ; écrire ; passer un SQL ; appeler une fonction métier ; lire commentaires, réglages de base, tâches `cron`, coffre, journaux, sessions d'autrui ; voir le tableau de bord (schémas exposés, authentification) ni n8n. **La requête d'appelants (`pg_stat_statements`) n'est pas couverte** : le texte des requêtes d'autrui exige `pg_read_all_stats`, refusé car il montre des valeurs [H]. Une analyse portant sur les données reste hors de cet accès.

## 4. SQL (non exécuté), à lancer par Kris sur chaque base

**P0, avant création** (comptes seuls ; attendu : 0 partout, sinon arrêt et examen par Kris) :
```sql
set transaction read only;
with m(r) as (select '(xkeysib-|xsmtpsib-|eyJ[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9_-]{20,}|bearer\s+[A-Za-z0-9._-]{16,}|(secret|token|api_?key|password)\w*\s*:?=\s*''[^'']{8,}'')')
select 'fonctions' lieu, count(*) n from pg_proc p join pg_namespace s on s.oid=p.pronamespace, m where s.nspname !~ '^(pg_|information_schema)' and p.prosrc ~* m.r
union all select 'declencheurs', count(*) from pg_trigger t, m where not t.tgisinternal and (pg_get_triggerdef(t.oid) ~* m.r or pg_get_triggerdef(t.oid) ~* 'authorization|apikey|secret')
union all select 'reglages', count(*) from pg_db_role_setting d, unnest(d.setconfig) c where split_part(c,'=',1) ~* 'secret|token|password|key';
```
**Création** (une transaction ; échoue si le rôle existe) :
```sql
begin;
create role nils_catalogue login noinherit connection limit 2;  -- aucun GRANT
alter role nils_catalogue set default_transaction_read_only = on;  -- confort, pas une barrière
alter role nils_catalogue set statement_timeout = '15s';
alter role nils_catalogue set search_path = pg_catalog;
commit;
```
Puis, par Kris seul, `\password nils_catalogue` (psql) et `alter role nils_catalogue valid until '<aujourd'hui + 12 mois>';`.

**Contrôle** (attendu : cinq `false`, 0, 0, 0 ; `definer_lecture` : liste à juger une fois par SECURITY) :
```sql
set transaction read only;
with r as (select * from pg_roles where rolname='nils_catalogue'),
f as (select p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' ecrit, p.oid::regprocedure::text nom
  from pg_proc p join pg_namespace s on s.oid=p.pronamespace, r
  where p.prosecdef and p.prorettype not in ('trigger'::regtype,'event_trigger'::regtype) and s.nspname !~ '^(pg_|information_schema)'
    and has_schema_privilege(r.oid,s.oid,'usage') and has_function_privilege(r.oid,p.oid,'execute'))
select rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, rolreplication,
 (select count(*) from pg_auth_members m where m.member=r.oid) appartenances,
 (select count(*) from pg_class c join pg_namespace s on s.oid=c.relnamespace
   where c.relkind in ('r','v','m','p','f') and s.nspname !~ '^(pg_|information_schema)' and has_schema_privilege(r.oid,s.oid,'usage')
     and (has_table_privilege(r.oid,c.oid,'select,insert,update,delete,truncate') or has_any_column_privilege(r.oid,c.oid,'select,insert,update'))
     and not exists (select 1 from pg_depend d where d.classid='pg_class'::regclass and d.objid=c.oid and d.deptype='e')) relations,
 (select count(*) from f where ecrit) definer_ecrivantes,
 (select string_agg(nom, ', ' order by nom) from f where not ecrit) definer_lecture
from r;
```
**Retour** : `alter role nils_catalogue nologin;` puis `select pg_terminate_backend(pid) from pg_stat_activity where usename='nils_catalogue';` puis `drop role nils_catalogue;`. Aucun autre objet à défaire.

[H] : création et arrêt de session permis à `postgres` chez le fournisseur ; forme du nom d'utilisateur par le pooler ; schémas du fournisseur à écarter du contrôle (liste de `SRC-PROC` Q2) ; fonctions d'envoi (`net`, `http`) sans `USAGE` atteignable.

## 5. Modifications de configuration

| Objet | Modification exacte | Auteur |
|---|---|---|
| `outils\pg_catalogue.ps1` et `outils\pg_catalogue\releves.json` (neufs) ; `pg_acces*.ps1` **inchangés** | paramètres : `-Agent POSEIDON`, `-Cible FANZONE_PROD` ou `EOS_PROD`, `-Releve <liste>`, `-Objet` (motif `schema.nom`, `definition` seul). Ni `-Requete` ni `-Fichier`. SQL des relevés lu sur `refs/heads/main`. Paramètres de connexion dans un sous-dossier distinct de ceux de la recette, chemin constant ; `verify-full` seul. À chaque appel, même transaction `READ ONLY` toujours annulée : marqueur de recette absent, identité de la cible, rôle `nils_catalogue`, contrôle du §4 (sauf liste), tout `definer_lecture` nouveau signalé. Sortie plafonnée et expurgée ; journal sans résultat | DEVOS ; QUALYS ; revue SECURITY ; fusion ZEUS |
| `.claude\agents\poseidon.md` | (a) description : remplacer « exclusivement sur EOS Recette et FanZone Recette, par le script d'accès PostgreSQL » par « sur EOS Recette et FanZone Recette par le script d'accès PostgreSQL, et en production pour les seuls relevés de catalogue nommés » ; (b) titre « Ton seul accès aux bases » : « Tes accès aux bases » ; « Tu passes **uniquement** » : « En recette, tu passes **uniquement** » ; « jamais une base de production » : « jamais une base de production hors du point suivant » ; (c) ajouter le point ci-dessous | **Kris** |
| Réglages (`.claude\settings.json`) | **aucune.** Pas de règle `allow` de commande (doctrine §2) ; les refus, `mcp__*` compris, restent. Le contrôle automatique peut refuser l'appel [H] : arrêt, compte rendu, aucun contournement | - |
| Doctrine | ajouter : « §8 Catalogues de production (ACC-CAT). Par accord permanent de Kris, POSÉIDON lance seul les relevés nommés de `pg_catalogue.ps1`. Tout ajout ou changement de relevé, du script ou du rôle : avis SECURITY avant fusion ; un relevé qui lirait une table, des réglages ou appellerait une fonction métier : accord de Kris. Aucun relevé pendant une fenêtre de mise en service. Résultats hors Git tant qu'ils ne sont pas relus. Tout autre acte en production reste au niveau 3. » | ZEUS, après accord |

Point (c) : « **Production, catalogues seuls** : `outils\pg_catalogue.ps1 -Agent POSEIDON`, relevés nommés, FanZone et EOS. Jamais `psql`, jamais un autre usage de ces paramètres de connexion, jamais une ligne de table. Secret, donnée personnelle, refus de garde ou fonction nouvelle ouverte à `PUBLIC` : tu t'arrêtes et tu rends compte. »

QUALYS n'a pas cet accès. `GOVERNANCE.md` et les autres définitions n'ont pas été examinés à cette fin.

## 6. Mise en œuvre

**Gestes de Kris, une fois** (environ 30 à 45 minutes, estimation) : (1) INC-BREVO A à D, dus de toute façon, avec leurs phrases ; (2) la phrase ci-dessous ; (3) sur chaque base : P0, création, mot de passe, contrôle ; (4) saisir paramètres de connexion et politique dans le sous-dossier prévu, selon la fiche de DEVOS ; (5) appliquer le texte à `poseidon.md`. **Ensuite** : un renouvellement d'échéance par an ; un geste seulement si la garde refuse (droit nouveau en base).

**Épreuve avant usage** : (1) hors ligne, psql simulé : `-Requete`, relevé inconnu, `-Objet` injecté, autre agent ou cible, tous refusés ; (2) PostgreSQL local jetable, objets fictifs : création et retour du rôle, table illisible, garde qui refuse une écrivante ouverte à `PUBLIC`, faux secret retenu par `definition` et par P0, chaque relevé joué ; (3) production : contrôle du §4 par Kris, puis `verifier`, puis `q2`, comparé aux CSV de Kris. Aucun essai d'écriture ni d'appel de fonction métier en production. Écart : `nologin`, sans correction à chaud.

**Phrase d'accord** : « J'accorde l'accès de catalogue ACC-CAT : j'arbitre pour ce seul accès le blocage de SRC-S1 sur les accès de production des agents ; j'autorise l'équipe à le préparer et à l'éprouver en local ; puis, après avis SECURITY sur le candidat fusionnable et après INC-BREVO A à D et la fin de la première fenêtre de mise en service, je crée moi-même le rôle nils_catalogue sur FanZone et EOS Production, je saisis les mots de passe et les paramètres, j'applique la modification de poseidon.md, et POSÉIDON peut lancer seul, sans nouvel accord, les relevés nommés de catalogue. J'accepte les risques résiduels du §7. Rien d'autre en production n'est autorisé. »

**Charge et délai** (estimations, non engageantes) : DEVOS une mission, QUALYS un passage, SECURITY un avis ; environ une journée d'équipe, après la mise en service ; activation dès INC-BREVO D.

## 7. Risques résiduels et avis

| Nature | Contenu |
|---|---|
| Imposé par la base, une fois contrôlé | aucun droit de table ni appartenance ; aucune écrivante `definer` atteignable (critère textuel) ; échéance et nombre de connexions |
| Script (arrête l'erreur) | liste fermée, lecture seule, garde, retenue des textes sensibles |
| **Règle seulement** | agents qui disposent de PowerShell : même compte Windows, script et liste sur `main` modifiables par eux, identifiant atteignable par un code qui ouvrirait le fichier. Aucune isolation technique |
| **Résiduel principal** | hors du script, ce rôle ouvre tout ce que `PUBLIC` permet : corps des fonctions, lectures `definer` (`definer_lecture`, qui peuvent rendre des données personnelles), transaction en écriture sur ce qui échapperait au critère textuel. Le fermer demande des retraits à `PUBLIC` (risque de casse) : à décider sur la liste réelle |
| Autres | motifs de retenue incomplets (un secret ou un nom écrit autrement passerait dans la session du modèle) ; nouvelle fonction ouverte à `PUBLIC` entre deux relevés ; noms d'objets parfois parlants ; anciennes copies du secret tant qu'INC-BREVO F n'est pas fait |
| Non vérifiable d'ici | droits réels en production, comportement du fournisseur, réaction du contrôle automatique, accès non journalisés |

**Avis SECURITY.** Préparation locale : **AUTORISÉE** sur demande de Kris ou GO de ZEUS. Rôle, identifiant, connexion et relevé en production : **BLOQUÉS** sans la phrase. Réserves **bloquantes** à l'activation : INC-BREVO D et 4.4 ; P0 à 0 ; contrôle conforme ; `definer_lecture` jugée ; épreuves 1 et 2 ; aucune activation pendant une fenêtre de mise en service. **Non bloquantes** : INC-BREVO F ; retraits à `PUBLIC` sur les lectures ; couverture des appelants.

**Couverture** : lus `D-434` à `D-477`, `pg_acces.ps1` et son module (code seul), `poseidon.md`, réglages, doctrine, `SRC-S1`, `SRC-PROC`, `AVIS-UNIQUE`, plan INC-BREVO, notice des corrections de CORE. Aucun paramètre de connexion, politique réelle ou état Git consulté ; aucune commande.
