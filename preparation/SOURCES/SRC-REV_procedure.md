# SRC-REV : avis sur le paquet de consultation de CORE et procédure de mise en service

Avis SECURITY du 04/12/2026, mission SRC-REV (D-446). Lecture seule, aucune connexion ni exécution. Grille : `SRC-S1`, proportionnée à un seul compte.
Marques : [V] lu dans les pièces ; [D] déclaré ; [H] hypothèse sur PostgreSQL ou le fournisseur, à confirmer ; [I] inconnu.

## 0. Conclusion

- **Corrections et essais locaux : AUTORISÉ. Application en production et activation : BLOQUÉ** tant que B1 à B6 ne sont pas réunis et que la phrase du geste n'est pas donnée.
- La conception (une porte, catalogue fermé, lecture seule ou annulation) est **retenue**. Aucune solution concurrente n'est demandée.
- **La porte ne borne pas le rôle.** Qui détient le mot de passe et un canal SQL n'a pas à passer par `consulter` : il agit avec tout ce que `PUBLIC` permet, en écriture.

## A. Avis

### A.1 Rôle et privilèges effectifs
- [V] Attributs prévus corrects : `login noinherit nocreatedb nocreaterole noreplication`, aucune appartenance, aucun droit de table sur le métier, `EXECUTE` octroyé sur `consulter` seul ; `nils_engine` a en plus la lecture et l'écriture sur `engine.*`.
- [D CORE] FanZone : 33 fonctions `SECURITY DEFINER` écrivantes ouvertes à `PUBLIC` ; 27 contrôlent `auth.uid()` ou un rôle admin, 4 sont des déclencheurs, 2 sans contrôle visible (`supprimer_competition`, `maj_hole_stats_licences`).
- **Les 27 « protégées » ne le sont pas contre ce rôle.** [V mécanisme] L'identité est lue dans `request.jwt.claims`, un réglage de session que `consulter` pose lui-même ; [H] tout détenteur d'un canal SQL peut le poser aussi, avec le compte ou le rôle de son choix. La parade de CORE (« refusent sans identité ») ne tient que sans SQL libre. La même voie permet de lire les données d'autrui par les fonctions de lecture ouvertes à `PUBLIC`.
- [H] Le détenteur peut aussi relever `statement_timeout`, ouvrir une transaction en écriture et lire les corps de fonctions au catalogue (donc un secret qui y resterait, INC-BREVO, état à jour [I]). EOS : fonctions ouvertes à `PUBLIC` [I].
- [V] `callerIds` limite qui **appelle le sous-workflow**, pas qui **réutilise l'identifiant** : quiconque modifie un workflow de l'instance ayant accès à cet identifiant dispose d'un SQL libre sous ce rôle.
- **La porte tient si n8n n'exécute que la requête fixe. Elle ne tient pas contre un mot de passe sorti de n8n ou un identifiant réutilisé.**

### A.2 Identité
- [V] Le compte est fourni par l'appelant et comparé à `comptes_alpha`. Avec **une seule ligne active**, la porte ne peut servir que ce compte : suffisant pour l'Alpha à un compte, **à condition que l'entrée d'ENGINE soit authentifiée**.
- **Rien dans le paquet n'authentifie le Product Owner.** `comptes_alpha` et la connaissance d'un uuid ne sont pas une authentification. Elle ne peut venir que de l'entrée d'ENGINE (accès protégé dont Kris seul détient le moyen), le compte étant une constante serveur, jamais tirée du message, du modèle, des arguments ou d'un `session_id`.
- [V] Écarts à « mon compte et ma fiche » : `calendrier` transmet la clé `fiche` ; [V `calendrier\01` l. 276-286] toute fiche liée au compte, ou homonyme sans licence, est acceptée. Le refus des clés d'identité ne porte que sur le premier niveau (`contexte`, `fiche` imbriqués non filtrés, hors `joueur_id`). La proposition v1.1 §2 annonce `fiche` refusée : la migration ne le fait pas.
- **P-5 avant un deuxième compte (bloquant)** : compte dérivé en base d'un jeton du joueur vérifié (à défaut par une entrée serveur de confiance, garantie alors portée par ce code) ; plus de paramètre de compte librement nommable ; lien compte-fiche vérifié et non modifiable seul par l'utilisateur ; négatifs « A demande B », jeton absent, forgé, expiré ; retrait à PUBLIC étendu aux lectures nominatives ; préalables `SRC-S1` §3 et K2, K5. Avis neuf requis.

### A.3 Mode L, mode A, preuves
| Point | Jugement |
|---|---|
| Mode L | [V code, preuve locale] efficace contre écritures de tables, `nextval`, file d'appels `pg_net`, y compris en `SECURITY DEFINER` ; retour en écriture refusé. [H] N'arrête ni les tables temporaires ni un appel synchrone (`http`, `dblink`). `analytics.mon_joueur_id()` s'exécute **avant** la lecture seule |
| Mode A | [V] annule le sous-bloc : tables, tables temporaires, file `pg_net` simulée. [H] N'annule ni séquences, ni appel synchrone, ni `dblink`. Verrous brefs sur les caches |
| SQL dynamique | [V] aucun dans `_appeler`. Dans les fonctions appelées : [I]. `nils_requete`, ouvert en A, est signalé comme exécutant du SQL construit [D 28/11, `SRC-S1` P8] ; l'annulation n'empêche pas de **rendre** ce qu'il lit |
| Droits dans la porte | [H] Une fonction `SECURITY INVOKER` appelée depuis `consulter` s'exécute comme son propriétaire (`postgres`) : **la RLS ne filtre plus**, la revendication `authenticated` n'y change rien. Non essayé |
| Preuves locales | PostgreSQL 16, bouchons, résultats [D] non rejoués ; cible 17 [D]. « Accès directs refusés » vaut pour la seule fonction dont le script retire `PUBLIC` : les autres bouchons restaient appelables. Pas de connexion réelle sous le rôle, pas d'essai RLS, pas de définition EOS relue. Empreintes du paquet non recalculées |

### A.4 Passerelle n8n
- [V] Requêtes fixes et paramétrées ; inactive ; `workflowsFromAList` ; seul `saveDataSuccessExecution: none` est posé. Erreurs, essais manuels et progression restent enregistrables [H] ; le message SQL (300 caractères) remonte à l'appelant.
- [V] Les workflows **appelants** d'ENGINE verront les résultats réels. D-113 y impose la conservation des exécutions, et l'outil des agents n'en expurge que les secrets : **des données réelles entreraient dans le contexte d'agents.** K4 (30 jours) ne règle pas qui lit.
- Instance n8n visée, et accès des agents à celle-ci : [I].

### A.5 Migrations
- [V] Aucun objet ni droit existant modifié ; ajout d'un schéma, d'une table, de deux fonctions, d'un rôle par base ; sur EOS, schéma `engine`.
- [V] `schema if not exists`, `table if not exists`, rôle créé seulement s'il manque : un `engine` préexistant serait repris, ouvert à `nils_engine` sur **toutes** ses tables, puis **détruit** par le retour `02b`. Existence [I].
- [V] `02b` efface `engine` dans la même transaction que le retrait de la consultation ; l'exécution « partie 1 seule » repose sur un découpage manuel.

### A.6 K3 : ce qui partirait au modèle
Le paquet n'appelle aucun modèle [V] ; tout dépend d'ENGINE. Sorties possibles : calendrier (épreuves, plus club, ligue, présence d'une fiche) ; cartes, index, Mérite (données sportives personnelles ; classements avec des tiers) ; `mes_fiches` (fiches liées, enfants compris le cas échéant [I]) ; EOS (référentiel, contrat de ton, extraits de vidéos d'origine tierce, `membre` renvoyé dans `kg`) ; texte de la question, aussi vers le fournisseur de vecteurs pour `emb` [I].
**Règle** : question et résultats minimisés par liste de champs, dans le code. Jamais : identifiant de compte, membre ou fiche, licence, nom, courriel, téléphone, position, ligne brute, donnée privée d'un tiers ou d'un mineur, message d'erreur SQL, résultat de `mes_fiches`. Classements et Mérite publics : distinction K1 de D-446. Contenus tiers : restitution fermée par défaut (D-224, anti-recopie).

### A.7 Réserves

**Bloquantes avant activation**
| N° | Exigence | Risque réaliste |
|---|---|---|
| B1 | Aucune fonction `SECURITY DEFINER` écrivante (hors déclencheurs) exécutable par `nils_passerelle` ni `nils_engine` : relevé, retrait compensé à `PUBLIC` (M1), contrôle. Seul Kris peut accepter ce risque à la place, par écrit | mot de passe sorti ou identifiant réutilisé : suppression de compétitions, écritures sous l'identité d'autrui |
| B2 | Catalogue corrigé (M2, M3) ; toute fonction du catalogue `INVOKER` sur des tables à RLS, à SQL dynamique ou à appel sortant est retirée, sauf corps relu | lecture des données de tous, sortie de données |
| B3 | Migrations qui s'arrêtent sur l'existant, retours séparés (M4, M5) | droits ouverts sur un schéma étranger, effacement |
| B4 | Entrée d'ENGINE authentifiée, compte constant côté serveur, arguments construits par code (clés fixes), une seule ligne active par base | un tiers atteignant l'entrée lit les données de Kris |
| B5 | Mot de passe long, aléatoire, saisi dans n8n seul ; aucun agent ne lit, modifie ni exécute les workflows portant les identifiants ou des données réelles, ni leurs exécutions (confirmé par Kris) ; réglages du geste C ; Kris tranche l'exception à D-113 | données réelles dans les sessions d'agents ; SQL libre |
| B6 | K3 écrit (fournisseurs, familles) et A.6 appliqué dans le code, vérifié sur la trace du premier envoi par Kris | envoi de données personnelles |

**Non bloquantes** : `supprimer_competition` appelable par `anon` [D] : **urgent**, traité à part (INC-DROITS), M1 ne le ferme pas ; INC-BREVO et droits d'`anon` (bloquants avant un deuxième compte) ; `nils_engine` cumule consultation et écritures, contrairement à `SRC-S1` §1, toléré à un compte ; chaîne complète `P6` non relue au-delà du premier niveau ; nouvelle fonction créée plus tard ouverte à `PUBLIC` par défaut (rejouer Q2 à chaque changement de CORE) ; purge à 30 jours de `engine.journal` et `traces` à prévoir avant J+30 (K4) ; [H] la Passerelle refuse `args` au-delà de 8000 caractères, probablement moins qu'un vecteur `emb` : défaut fonctionnel à voir par CORE et ATHÉNA.

### A.8 Modifications indispensables, à demander à CORE
- **M1** : fournir la liste des signatures (les 33 ne sont pas dans le paquet) et une migration séparée `01c`, avec retour (au besoin `02d` pour EOS) : pour chaque fonction `DEFINER` écrivante non déclencheur ouverte à `PUBLIC`, accorder d'abord `EXECUTE` nommément à `anon`, `authenticated`, `service_role` et à tout autre rôle qui en dépend d'après le relevé, puis retirer `EXECUTE` à `PUBLIC`. Aucun corps modifié ; les accès actuels de ces rôles sont conservés. Retour : réaccorder à `PUBLIC`.
- **M2** : dans `01`, retirer `requete` (liste des modes et `_appeler`, précontrôle).
- **M3** : dans `01`, `calendrier` retire la clé `fiche` fournie (comme `membre`).
- **M4** : dans `01` et `02`, le précontrôle arrête la migration si `nils_consultation`, `engine`, `nils_passerelle` ou `nils_engine` existent déjà.
- **M5** : scinder `02b` : `02b` (consultation seule) et `02c` (destruction d'`engine` et de `nils_engine`).

## B. Procédure consolidée pour le Product Owner : trois gestes

Tout est exécuté par Kris. Aux agents : seulement noms de fonctions, booléens, empreintes, codes et durées ; **aucune donnée, aucun secret**. Une phrase vaut pour son seul geste.

### Avant le geste A (agents)
CORE : M1 (liste), M2 à M5. ATHÉNA et DEVOS : intégration, entrée authentifiée, minimisation, essais locaux à données fictives.

### Geste A : relevé, FanZone puis EOS (lecture seule)
**Phrase** : « J'autorise l'exécution en production, par moi-même, des requêtes Q1 à Q3 de SRC-REV sur FanZone et EOS, en lecture seule, sans lecture de ligne métier. »
Encadrer par `begin transaction read only;` et `rollback;`.

```sql
-- Q1 : existant et extensions (attendu : aucun schéma ni rôle homonyme)
select version();
select nspname from pg_namespace where nspname in ('nils_consultation','engine');
select rolname from pg_roles where rolname in ('nils_passerelle','nils_engine');
select extname from pg_extension where extname in ('http','dblink','pg_net');
select nspname, has_schema_privilege('public',oid,'usage') u, has_schema_privilege('public',oid,'create') c
  from pg_namespace where nspname !~ '^pg_';
select c.oid::regclass from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where c.relkind in ('r','v','m','p') and n.nspname !~ '^(pg_|information)' and has_schema_privilege('public',n.oid,'usage')
   and has_table_privilege('public',c.oid,'select,insert,update,delete,truncate');
-- Q2 : DEFINER atteignables par PUBLIC
select p.oid::regprocedure f, p.prorettype='trigger'::regtype declencheur,
  p.prosrc ~* '\m(insert|update|delete|truncate)\M' ecrit_probable, has_function_privilege('anon',p.oid,'execute') anon
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where p.prosecdef and n.nspname !~ '^(pg_|information)' and has_schema_privilege('public',n.oid,'usage')
   and has_function_privilege('public',p.oid,'execute') order by 1;
-- Q3 : fonctions du catalogue (booléens et empreintes seuls)
select p.oid::regprocedure f, p.prosecdef, p.provolatile, pg_get_userbyid(p.proowner) proprietaire,
  md5(pg_get_functiondef(p.oid)) empreinte, p.prosrc ~* '\mexecute\M' sql_dyn,
  p.prosrc ~* '(net\.|http|dblink|vault\.|cron\.)' sortant
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where (n.nspname='public' and p.proname ~ '^(chat_|nils_|proto_dossier|proto_lecture|kg_|match_coach)')
    or (n.nspname='analytics' and p.proname='mon_joueur_id') order by 1;
```
`ecrit_probable` est un indice : la liste M1 de CORE est comparée à Q2, tout écart est nommé.
**Arrêt** : schéma ou rôle homonyme ; `PUBLIC` peut créer dans `public` ou `extensions`, ou toucher une table métier ; `net` atteignable avec envoi possible ; liste M1 inconciliable avec Q2.
**Entre A et B** : CORE ajuste M1 et retire les fonctions visées par B2 ; DEVOS rejoue en local migrations et retours (avec un témoin `INVOKER` sous RLS) ; SECURITY rend **un seul** contrôle court du candidat et du relevé. Pas d'autre qualification.

### Geste B : installation inerte (SQL, sans mot de passe)
**Phrase** : « J'autorise l'application en production, par moi-même, des migrations 01, 01c et 02 (et 02d s'il existe) corrigées et relues, y compris le retrait compensé à PUBLIC sur les fonctions listées, l'inscription de mon seul compte, et les retours 01b, 01c et 02b si un contrôle échoue, sans effacement d'engine. »
Ordre : FanZone `01`, `01c`, insertion de son compte, contrôles ; puis EOS `02` (`02d`), insertion de son membre, contrôles. Sans mot de passe, les rôles ne se connectent pas [H].

```sql
-- C1 (remplacer le rôle par nils_engine sur EOS) : attendu false,false,false,false,false puis 0
select rolsuper, rolbypassrls, rolcreaterole, rolcreatedb, rolinherit from pg_roles where rolname='nils_passerelle';
select count(*) from pg_auth_members where member='nils_passerelle'::regrole;
-- C2 : rejouer Q2 avec 'nils_passerelle' à la place de 'public' : aucune ligne écrivante hors déclencheur
-- C3 : attendu 1
select count(*) from nils_consultation.comptes_alpha where actif;
-- C4 : résultat lu par Kris seul, non recopié (EOS : 'conseil_referentiel')
begin; select nils_consultation.consulter('<MON_COMPTE>','index_joue','{}'); rollback;
```
Vérifier aussi que `nils_consultation` et `engine` ne sont pas ajoutés aux schémas exposés par l'API, et qu'un usage courant des fonctions touchées par `01c` répond.
**Arrêt** : précontrôle en échec ; C1 à C4 non conformes ; fonction servant une autre fiche que la sienne ; régression de l'application.
**Retour** : `01c` retour, `01b`, `02b`. Ne jamais lancer `02c` sans accord distinct.

**Entre B et C** : DEVOS fournit la version finale de l'entrée authentifiée, des appelants et de la minimisation, testée à données fictives ; aucun agent ne reçoit d'identifiant.

### Geste C : mise en service (n8n) et première lecture
**Phrase** : « J'autorise la mise en service de la Passerelle dans mon n8n : mots de passe posés et saisis par moi seul, import, appelants listés, entrée d'ENGINE authentifiée, essais de refus puis lecture sur mon seul compte et ma seule fiche, avec les envois au modèle limités à ma décision K3, les exécutions conservées 30 jours au plus et non lisibles par les agents. »
1. Écrire K3 et l'exception à D-113 pour les workflows à données réelles (recommandé : aucune conservation sur la Passerelle ; sur les appelants, conservation réservée à Kris, sinon aucune).
2. Poser chaque mot de passe de préférence par `\password nils_passerelle` et `\password nils_engine` (`psql`) ; l'éditeur SQL peut garder le texte en historique ou journaux [H]. Créer les deux identifiants n8n, accessibles à Kris seul.
3. Importer inactif ; `callerIds` = identifiants exacts ; succès **et** erreurs : `none` ; essais manuels et progression : non enregistrés. Aucun autre nœud n'utilise ces identifiants, hors écritures paramétrées d'ENGINE dans `engine.*` avec `nils_engine`.
4. Refus attendus : fonction inconnue (`fonction_non_ouverte`) ; uuid inventé (`compte_non_autorise`) ; `args` avec `membre` (`identite_fournie_refusee`) ; `requete` (`fonction_non_ouverte`) ; appel depuis un workflow non listé (refusé) ; entrée d'ENGINE sans authentification (refusée, aucune exécution de la Passerelle).
5. Première lecture : `calendrier`, puis `index_joue`, puis `conseil_referentiel`. Kris vérifie sa fiche, `mes_fiches` (toute autre fiche liée : retirer l'opération) et ce qui est parti au modèle.

**Arrêt au premier écart**, sans correction à chaud. **Coupure** (couverte par B et C) : désactiver les workflows, puis sur chaque base (exemple FanZone) :
```sql
alter role nils_passerelle nologin;
select pg_terminate_backend(pid) from pg_stat_activity where usename='nils_passerelle';
```
Réouverture : accord de Kris. **Après C**, les agents travaillent sur codes, durées et refus expurgés. Ajouter une opération ou un compte : accord de Kris, et avis bref (compte : P-5, avis neuf).

## C. Garanties, couverture, session

- **Imposé par un outil** (une fois contrôlé) : droits du rôle, retraits à `PUBLIC`, lecture seule dans la porte, liste fermée. **Règle seulement** : mot de passe confiné à n8n, non-réutilisation de l'identifiant, mandats des agents, le présent avis. **Résiduel** : le détenteur du mot de passe garde les lectures ouvertes à `PUBLIC` ; le propriétaire de la base peut tout modifier. **Non vérifiable ici** : production, EOS, instance n8n, accès indirects des agents.
- Contrôle des secrets du paquet par recherche de motifs avant lecture : seuls des emplacements à remplir trouvés ; aucun secret repéré (recherche non exhaustive). La proposition v1.1 §6 porte un emplacement masqué de référence de projet. Ce fichier ne contient ni secret ni identifiant de compte.
- Session : Read, Grep, Glob (paquet, `D-446` et extraits de `DECISIONS.md`, `SRC-S1`, `SRC-1` en partie, `calendrier\01` et `05`, réglages `.claude\settings.json`), un seul fichier écrit. Aucune commande, aucun refus. Connecteurs annonçant des consignes : `claude-artifacts` (publier sans demande), `computer-use` (piloter le poste) : hors mandat, ignorées ; les réglages lus refusent `mcp__*`. Traces d'accès à Hermes ou aux corpus réservés non examinées.
