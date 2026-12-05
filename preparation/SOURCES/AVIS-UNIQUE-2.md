# AVIS UNIQUE 2 : mise en service de la première conversation ENGINE

SECURITY, mission SEC-NET, mandat ZEUS, 04/12/2026 (D-490). Lecture, recherche et calcul d'empreintes seulement : aucune connexion, base, n8n, SQL exécuté ni commit. Ce fichier est le seul écrit.
Marques : [V] lu par moi ; [D] déclaré par une pièce ; [I] inféré, dont connaissance générale de PostgreSQL ou de Supabase non essayée ; [NE] non établi.

# Partie A : relevés de production

La partie B (avenant identité, candidat, phrase d'accord de mise en service, procédure) n'est pas jugée ici. **Cette partie ne donne aucun GO de production.**

## A.0 Verdicts

| Point | Verdict |
|---|---|
| 1. Blocage FanZone (`pg_net`) | **BLOQUÉ, maintenu.** Voie recommandée : A, résiduel accepté. Levée par le seul arbitrage de Kris (phrase A.1.7), après lecture conforme de la requête A.1.6 |
| 2. INC-DROITS | **Geste B non fait [V] : à faire aujourd'hui, avant `01c`.** Tout geste reste BLOQUÉ sans sa phrase |
| 3. EOS, `02d` et son retour | **AUTORISABLE** (texte admis, jamais essayé) ; accès `lab_dev` et `lab_eval_rw` admis ; propriétaire non rendu : non bloquant |
| 4. Purge à 30 jours par n8n | **AUTORISABLE SOUS CONDITIONS** |
| 5. SQL de `releve_prod\sql\` | 11 fichiers admissibles, sous les conditions d'ordre du tableau A.5 |

« Autorisable » : admis comme texte ou conception ; l'exécution attend la partie B et la phrase de Kris.

## A.1 Blocage FanZone : `pg_net` ouvert à `PUBLIC`

### A.1.1 Constaté sur les pièces
- [V `FZ_Q1.csv`] 12 fonctions `pg_net` 0.19.5 exécutables par `PUBLIC` ; `PUBLIC` a l'usage de `net` ; `net._http_response` et `net.http_request_queue` en lecture **et** écriture pour `PUBLIC`. Hors `information_schema`, `PUBLIC` n'a l'usage que de `net` et `public` ; les deux seules relations rendues comme ouvertes à `PUBLIC` sont celles de `net`.
- [V `FZ_Q3.csv`] aucune ligne `sortant` vraie sur les fonctions relevées pour la porte et le Calendrier.
- [V candidat conducteur, Passerelle] les requêtes Postgres sur la porte ont un texte fixe et des valeurs passées en paramètres ; [V migration `01` v1.2] catalogue fermé sans SQL dynamique dans la porte ; mode L en lecture seule avant l'appel, mode A annulé.
- L'arrêt appliqué est le mien (`SRC-PROC` §1, `AVIS-UNIQUE` §3). Le constat de DEVOS est exact ; sa « portée du blocage » est incomplète (voir A.1.2).

### A.1.2 Risque réaliste

| Situation | Atteint `pg_net` ? | Appréciation |
|---|---|---|
| Chaîne telle que livrée : message, modèle, porte | Non : aucune voie du message ou du modèle vers un texte SQL [V pièces ; comportement n8n NE] | risque non réaliste |
| Mot de passe `nils_passerelle` obtenu, ou identifiant n8n réutilisé dans un autre workflow, **avec SQL libre** | Oui | **seul scénario réaliste**. Pendant la fenêtre : Kris seul (règle). Hors fenêtre : l'identifiant reste dans n8n et toute personne ou clé d'agent pouvant écrire un workflow pourrait le réutiliser [I] |

Ce qu'un tel détenteur pourrait faire [I, rien essayé, rien appelé] :
- faire émettre des requêtes HTTP par la base, vers toute destination atteignable depuis elle ;
- lire la file et les réponses d'autres appels (rétention courte), dont des en-têtes secrets en attente (`INC-BREVO`) ;
- insérer, modifier ou supprimer des lignes de la file et des réponses, relancer le processus d'envoi : notifications et synchronisation de production perturbées ;
- **indépendamment de `pg_net`** : se déclarer un autre compte par les réglages de session que la porte utilise elle-même [V migration, l. 197-199] et appeler les fonctions `SECURITY DEFINER` restées ouvertes à `PUBLIC` après `01c`, dont des fonctions au nom d'administration (`admin_get_*`) [V `FZ_Q2.csv` ; leurs contrôles internes NE]. Ce résiduel était déclaré comme « lectures ouvertes à `PUBLIC` » ; il doit être dit en clair.

La porte ne protège contre aucun de ces gestes : ils la contournent. Le contrôle C ne les voit pas (il écarte `net` et ne compte que des fonctions `SECURITY DEFINER` au critère textuel).

### A.1.3 Règle interne et état préexistant
- **Règle interne** : « aucune ligne `envoi_public` » est un attendu que SECURITY a fixé. Il signale un risque réel, mais conditionné à la compromission d'un identifiant. Il n'est levé que sur arbitrage écrit.
- **Préexistant, établi** : ces droits ne viennent pas d'ENGINE. Étant donnés à `PUBLIC`, ils appartiennent déjà à `anon`, `authenticated` et aux **16 rôles à connexion** du relevé [V `FZ_Q1.csv` ; héritage de `PUBLIC` : règle PostgreSQL], dont `partner_api_reader`, `iris_lecture`, `kaypee_lecture`, `maat_lecture`, `merite_import`. `nils_passerelle` serait un rôle de plus de la même nature. Même constat sur les deux recettes pour `net.http_post` [D `PG-PASSAGE`].
- **Joignable par l'API** : `anon` et `authenticated` n'envoient pas de SQL libre par l'API ; elle n'atteint que les schémas exposés. **Que `net` ne soit pas exposé n'est établi par aucune pièce lue [NE]** ; l'exposition par défaut de Supabase ne le comprend pas [I]. Une fonction exposée qui relaierait une adresse fournie par l'appelant vers `net` n'est ni établie ni exclue [NE] : Q2 ne cherche pas les appels sortants.
- **Joignable indirectement** : des actions ordinaires déclenchent `notify_brevo_*`, qui envoient par `net` vers une adresse inscrite dans leur corps [D `INC-BREVO_plan`] ; l'appelant ne la choisit pas [I].
- Différence à retenir : « `anon` a déjà ce droit » ne vaut pas « même exposition ». La nouveauté d'ENGINE est un mot de passe de plus ouvrant un canal SQL direct, rangé dans n8n.

### A.1.4 Voies

| Voie | Faisabilité | Effets | Jugement |
|---|---|---|---|
| **A. Accepter le résiduel, avec conditions et phrase** | immédiate, aucun fichier de migration neuf | le résiduel A.1.2 demeure ; borné par le confinement et la coupure du rôle | **recommandée** |
| B. Retirer les droits sur `net` | **non établie** : propriétaire non rendu par Q1 ; probablement `supabase_admin`, auquel cas un retrait depuis l'éditeur serait sans effet tout en paraissant réussir [I `SEC-PG-CAPTURE_avis` §3] ; un déclencheur d'événement de la plateforme peut rétablir les droits [I] | `notify_brevo_on_club_member` et `notify_brevo_sync` (propriétaire `postgres` d'après leurs droits [V `FZ_Q2.csv`], `SECURITY DEFINER`, envoi par `net.http_post` et erreurs absorbées [D `INC-BREVO_plan`]) perdraient l'envoi **sans bruit** si `postgres` ne tenait le droit que de `PUBLIC` ; notifications et autres appelants non inventoriés | **non recommandée maintenant**. Durcissement préexistant, à instruire à part avec CORE après la première conversation, à partir de A.1.6 |
| C. Écarter `nils_passerelle` seul de ces droits | impossible : PostgreSQL ne permet pas de refuser à un rôle ce que `PUBLIC` détient | | écartée |
| C'. Autre chemin d'accès (API avec rôle à jeton, clé de service) | demande de changer des nœuds, un secret de plus et un schéma exposé ; clé de service exclue | surface plus grande, mécanisme neuf | écartée (D-483) |

La voie A est conforme à la cible à deux bases et ne crée aucun mécanisme provisoire.

### A.1.5 Conditions de la voie A

**Bloquantes**
- **N-1** : résultat de A.1.6 lu par SECURITY et conforme, avant `01c` et `01`.
- **N-2** : sous `nils_passerelle`, seuls les textes SQL fixes des workflows nommés par l'avis ; mot de passe long, distinct, posé par Kris par `\password` de préférence, saisi dans le seul identifiant n8n.
- **N-3** : de l'import à la coupure, aucun GO n8n à un agent ; Kris seul ouvre et modifie ces workflows.
- **N-4** : **à la fin de chaque fenêtre**, Kris joue `engine\releve_prod\sql\90_fanzone_coupure.sql` ; à l'ouverture de la suivante, après contrôle que n8n est dans l'état prévu : `alter role nils_passerelle login;`. Le conseil de `PROC-UNIQUE` §B.13 devient obligatoire. Cette réouverture de routine est la seule couverte ; après une coupure pour écart, nouvel accord.
- **N-5** : acceptation caduque avant tout second compte ou autre détenteur de l'identifiant, toute entrée publiée ou usage hors fenêtre, tout SQL non fixe sous ce rôle.

**Non bloquantes** : suspendre la clé n8n des agents pendant la fenêtre (rend leur exclusion technique) ; avancer `INC-BREVO` (rotation) ; signaler à CORE `partner_api_reader` et les autres rôles à connexion qui héritent de `net`.

**Nature des garanties.** Imposé par la base : `nologin` une fois joué, sessions fermées. Règle seulement : N-2, N-3, N-4 (le geste lui-même). Non détectable de façon fiable : un usage de `net` par ce rôle (le détenteur peut effacer les lignes).

### A.1.6 L'information manquante : une seule requête, FanZone, par Kris

Lecture du catalogue et d'un comptage de `cron.job` ; aucune ligne métier, aucun corps de fonction, aucune commande de tâche, aucun argument de déclencheur n'est restitué ; seuls les deux réglages `pgrst` nommés sont lus. **Jamais exécutée.** En cas d'erreur : le message seul. Résultat en CSV, limite de lignes désactivée : `C:\NILS\depot_cartes\releve\FZ_NET.csv`.

```sql
set transaction read only;
select 'etat'::text as rubrique, 'lecture_seule'::text as objet, current_setting('transaction_read_only')::text as valeur
union all
select 'schema_net', n.nspname::text, 'proprietaire=' || pg_get_userbyid(n.nspowner) || ' acl=' || coalesce(n.nspacl::text, '(defaut)')
from pg_namespace n where n.nspname = 'net'
union all
select 'fonction_net', p.oid::regprocedure::text,
  'proprietaire=' || pg_get_userbyid(p.proowner) || ' definer=' || p.prosecdef
  || ' editeur_membre_proprietaire=' || pg_has_role(current_user, p.proowner, 'member')
  || ' acl=' || coalesce(p.proacl::text, '(defaut)')
from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'net'
union all
select 'objet_net', c.oid::regclass::text,
  'type=' || c.relkind::text || ' proprietaire=' || pg_get_userbyid(c.relowner) || ' acl=' || coalesce(c.relacl::text, '(defaut)')
from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'net' and c.relkind in ('r','p','v','S')
union all
select 'declencheur_evenement', e.evtname::text, 'fonction=' || e.evtfoid::regproc::text || ' actif=' || e.evtenabled::text
from pg_event_trigger e
union all
select 'appelle_net', p.oid::regprocedure::text,
  'definer=' || p.prosecdef || ' proprietaire=' || pg_get_userbyid(p.proowner)
  || ' declencheur=' || (p.prorettype in ('trigger'::regtype, 'event_trigger'::regtype))
  || ' anon=' || (has_schema_privilege('anon', n.oid, 'usage') and has_function_privilege('anon', p.oid, 'execute'))
  || ' connecte=' || (has_schema_privilege('authenticated', n.oid, 'usage') and has_function_privilege('authenticated', p.oid, 'execute'))
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname <> 'net' and p.prosrc ~* 'net\.http_|supabase_functions\.http_request'
union all
select 'webhook_base', t.tgrelid::regclass::text, 'declencheur=' || t.tgname
from pg_trigger t join pg_proc p on p.oid = t.tgfoid join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'supabase_functions' and p.proname = 'http_request'
union all
select 'tache_cron', 'cron.job', 'citant_net=' || count(*) from cron.job where command ~* 'net\.http_'
union all
select 'api_reglage', r.rolname::text, s
from pg_db_role_setting d join pg_roles r on r.oid = d.setrole cross join lateral unnest(d.setconfig) s
where r.rolname = 'authenticator' and (s like 'pgrst.db_schemas=%' or s like 'pgrst.db_extra_search_path=%')
union all
select case when p.proname in ('nils_requete','exec_sql','admin_execute_sql') then 'sql_generique' else 'inc_droits' end,
  p.oid::regprocedure::text,
  'definer=' || p.prosecdef || ' usage_anon=' || has_schema_privilege('anon', n.oid, 'usage')
  || ' anon=' || has_function_privilege('anon', p.oid, 'execute')
  || ' connecte=' || has_function_privilege('authenticated', p.oid, 'execute')
  || ' cite_supprimer=' || (p.prosrc ~* 'supprimer_competition')
  || ' acl=' || coalesce(p.proacl::text, '(defaut)')
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where p.proname in ('supprimer_competition','maj_hole_stats_licences','nils_requete','exec_sql','admin_execute_sql')
order by 1, 2;
```

En même temps, au tableau de bord (réglages d'API) : noter les schémas exposés. L'absence de ligne `api_reglage` ne prouve rien : le tableau de bord fait foi.

**Lecture par SECURITY** (en partie B ou à part)

| Constat | Suite |
|---|---|
| `net` exposé par l'API | arrêt : incident préexistant joignable de l'extérieur, à traiter le jour même ; la phrase A.1.7 est à revoir |
| ligne `appelle_net` ou `sql_generique` avec `anon` ou `connecte` vrai, hors déclencheur | arrêt jusqu'à lecture de ce point ; conforme seulement s'il est établi que l'appelant ne choisit ni l'adresse ni le SQL |
| `club.supprimer_competition` avec `usage_anon`, `anon` et `cite_supprimer` vrais | rejoint INC-DROITS (A.2) |
| propriétaire de `net`, `definer`, tâches, webhooks | pour mémoire : dimensionnent la voie B ultérieure, ne retiennent pas la voie A |

Phrase de lecture : « J'autorise l'exécution en production sur FanZone, par moi-même, de la seule requête de lecture du §A.1.6 de AVIS-UNIQUE-2, sans lecture de ligne métier, et la consultation des schémas exposés par l'API. »

### A.1.7 Phrase d'arbitrage (après lecture conforme ; à reprendre au mot près dans la phrase unique de la partie B)

« J'arbitre le blocage pg_net de FanZone Production : j'accepte, pour mon seul compte pendant la première Alpha, que le rôle nils_passerelle hérite de PUBLIC l'usage du schéma net, l'exécution de ses fonctions et la lecture et l'écriture de net.http_request_queue et net._http_response ; qu'ainsi quiconque détiendrait son mot de passe ou réutiliserait son identifiant n8n avec un SQL libre pourrait faire émettre des requêtes HTTP par la base, lire, modifier ou supprimer la file et les réponses, en-têtes secrets en attente compris, perturber les notifications et, en se déclarant un autre compte, appeler les autres fonctions restées ouvertes à PUBLIC. Je coupe nils_passerelle à la fin de chaque fenêtre et ne le rouvre moi-même qu'au début de la suivante ; de l'import à la coupure, aucun agent n'a de GO sur mon n8n. Cette acceptation tombe avec tout second compte, tout autre détenteur de l'identifiant, tout SQL non fixe sous ce rôle ou tout écart ; elle ne corrige pas pg_net et n'autorise pas à elle seule la mise en service. »

**Reste bloqué** tant que cette phrase n'est pas dite après lecture conforme : `01c`, `01` v1.2, toute inscription, tout mot de passe, tout appel de la porte, tout import utilisant FanZone, donc la première conversation. La phrase dite, seul le point `pg_net` est levé : la partie B reste requise.

## A.2 INC-DROITS

**Constat** [V `FZ_Q2.csv`, à l'instant du relevé] : `public.supprimer_competition(text,text)` et `public.maj_hole_stats_licences(text[],integer)` sont `SECURITY DEFINER`, écrivantes, exécutables par `PUBLIC` et `anon` (nommé), dans un schéma dont `PUBLIC` a l'usage. État depuis le relevé : [NE].

**Urgence : la plus haute, aujourd'hui.** D'après CORE [D], la seule clé publique de l'application suffit pour appeler la suppression. C'est un risque ouvert maintenant, sans lien avec ENGINE, plus immédiat que le résiduel `pg_net`. `01c` ne le ferme pas (elle conserve `anon`).

**Ordre : B avant `01c`**, sans attendre la séance. Conséquence assumée : `01c` s'arrêtera d'elle-même (« PUBLIC déjà retiré ») ; l'équipe retire les deux signatures de `01c` **et** de son retour, couverts par un addendum. Un `01c_RETOUR` non ajusté rouvrirait ces fonctions aux visiteurs : **bloqué**. Ne faire B après `01c` que si Kris renonce à B aujourd'hui, ce que je déconseille.

**Gestes de Kris** (`preparation\SECURITE\INC-DROITS_plan.md`)
1. Phrase A : « J'autorise l'exécution en production, par moi-même, des requêtes en lecture seule Q1, Q2, Q2b, Q3, Q4 et B1 du plan INC-DROITS, et la consultation des schémas exposés et des sauvegardes. »
2. Jouer au moins Q1, Q2, Q2b, puis B1, et conserver les lignes de B1 hors dépôt. **Bloquant avant B** : B1 conservé, Q2 et Q2b lues.
3. Phrase B : « J'autorise en production le retrait à PUBLIC et à anon de l'exécution de supprimer_competition et de maj_hole_stats_licences, en la maintenant pour authenticated et service_role, avec le retour arrière prévu. » Puis B2, hors import ou saisie de cartes en cours.
4. **Rejouer** `preparation\SOURCES\releve\Q2.sql` sur FanZone ; exporter sous un nom neuf, `FZ_Q2_apres_B.csv`, sans écraser `FZ_Q2.csv`. Attendu [I] : les deux fonctions absentes, le reste inchangé.
5. Vérifier l'enregistrement normal d'une carte et un écran public de résultats.
6. Ensuite sous 24 à 48 h : geste C (comptes connectés, avec sa phrase) et journaux (H).

**`club.supprimer_competition(text,text)` : pertinent.** [V] `SECURITY DEFINER`, `anon` et `PUBLIC` ont EXECUTE, aucun mot d'écriture dans son corps au critère textuel, `PUBLIC` sans usage de `club`. Un tel profil est compatible avec un relais vers une autre fonction [I] ; s'il relayait vers celle de `public` et que `anon` atteignait `club` par l'API, B serait contourné. Les trois faits sont [NE] : A.1.6 les donne (`usage_anon`, `cite_supprimer`) et le tableau de bord dit si `club` est exposé. Aucun retrait sur elle sans ce constat et une phrase propre.

**Aucune de ces trois fonctions n'a été appelée ni testée ; aucune ne doit l'être, par quiconque.**

## A.3 EOS : `02d` et son retour

SHA-256 recalculés par moi, égaux à `EMPREINTES_RELEVE.txt` :
- aller : `b174be621d59006cd77bf6cc1c6d788697f872493478c34c2b9686abca1cec36`
- retour : `fc02eaaa3390e10d4133b148631ddfc560bc77286389863b241300f15a6c1bd5`

| Lignes (aller) | Lu | Jugement |
|---|---|---|
| 1-9 | en-tête ; essai déclaré absent ; transaction | exact |
| 11-33 | précontrôle : 8 signatures, présence, `SECURITY DEFINER`, fonction non déclencheur, droits « (defaut) » ; sinon exception | les 8 signatures et leurs droits égalent les lignes 2 à 9 d'`EOS_Q2.csv` [V]. Ne contrôle ni propriétaire ni corps |
| 35-51 | 8 accords nommés (`anon`, `authenticated`, `service_role`, `lab_dev`, `lab_eval_rw`) puis 8 retraits à `PUBLIC` | forme admise ; aucune autre instruction ; aucun corps modifié ; 8 déclencheurs ou fonctions non écrivantes non touchés |
| 53-75 | contrôle : `PUBLIC` sans droit, les 5 rôles avec ; sinon annulation | couvre l'échec silencieux des accords |
| 77 | `commit` | |
| Brut contre ajusté | seules différences : en-tête, deux rôles dans les accords, deux lignes de contrôle [V] | conforme à `AVIS-UNIQUE` §3 |

| Retour, lignes | Jugement |
|---|---|
| 1-8 | « couper d'abord `nils_engine` » : **bloquant**, règle seulement, le fichier ne le contrôle pas |
| 9-26 | 8 réaccords à `PUBLIC`, 8 retraits des cinq accès, absents avant (droits par défaut) ; une transaction. Rétablit les mêmes droits, texte de droits désormais explicite [I]. Sans précontrôle : à ne jouer qu'après `02d`, et sans autre changement de droits entre-temps (non bloquant) |

**`lab_dev` et `lab_eval_rw`** : leur appel de ces 8 fonctions n'est pas établi [V `EOS_APPELANTS.csv` : le filtre ne vise aucun des 8 noms]. L'accord nommé n'ajoute rien à ce qu'ils tiennent de `PUBLIC` ; le retirer risquerait de casser l'évaluation sans bruit. `lab_eval_rw` détient déjà des accès nommés sur trois autres fonctions de `lab_eval` [V `EOS_Q2.csv`] ; rien de tel n'a été lu pour `lab_dev`. **Admis pour les deux ; réserve non bloquante** : revoir `lab_dev` au prochain usage du laboratoire. L'accord à `anon` suit la règle de `01c` (rôle existant inchangé) ; sans usage du schéma `lab_eval`, son effet réel dépend de ce schéma [NE].

**Propriétaire non rendu** : non bloquant. Si `postgres` ne pouvait pas accorder ni retirer, `PUBLIC` resterait et le contrôle annulerait toute la transaction [I]. Aucune requête supplémentaire demandée. En cas d'arrêt : pas de correction à chaud, pas de mot de passe `nils_engine`.

Après `02d`, seul le contrôle C à `ecrivantes` = 0 fait foi (**bloquant**).

## A.4 Purge à 30 jours

[V `EOS_Q1.csv`] `pg_cron` absent : seule la voie n8n s'applique ; ne pas installer d'extension. [V migration `03` v1.2] `engine.purger()` supprime dans `engine` seul les tours terminés, états inactifs, journal, traces et sessions plus anciens que la durée.

Workflow **`NILS PILOTE — purge engine`**.

**Bloquantes**
- deux nœuds seulement : déclencheur planifié quotidien ; Postgres « Execute Query » au texte exact `select engine.purger();`, sans expression, paramètre ni argument (un argument remplacerait la durée) ; identifiant `EOS — nils_engine` ;
- aucun autre déclencheur (ni webhook ni appel par un workflow, aucun appelant), connecteur MCP coupé, aucune conservation d'exécution ;
- Kris seul le crée, l'exécute et l'active ; aucun agent ne le lit, modifie ni lance ;
- premier lancement manuel : réponse avec `jours` = 30, sans erreur ; sinon ne pas activer ;
- **seule activation de la chaîne** ; la phrase de la partie B doit la nommer, avec son caractère irréversible ;
- comme aucune exécution n'est conservée, un échec serait muet : au début de chaque fenêtre, dans l'éditeur EOS, la requête ci-dessous doit rendre 0 ; sinon signaler.

```sql
set transaction read only;
select count(*) as en_retard from engine.orch_tours where cree_le < now() - interval '31 days';
```

**Non bloquantes** : `nils_engine` n'est pas coupé entre les fenêtres, sinon la purge échoue (EOS n'a pas `pg_net` au relevé) ; les tours restés non terminés ne sont pas purgés par la fonction et apparaîtraient dans ce comptage.

Retour : désactiver ; à désactiver avant `03b`. Les données purgées ne reviennent pas. Planification et conservation réelles de n8n : [NE].

## A.5 SQL de `engine\releve_prod\sql\`

Lus en entier ; empreintes recalculées égales à `EMPREINTES_RELEVE.txt` ; **aucun essayé sur une base**. Exécution par Kris seul, repères remplacés dans l'éditeur sans enregistrer, résultats nominatifs non renvoyés.

| Fichier | Verdict | SHA-256 |
|---|---|---|
| `01_fanzone_verif_ma_fiche` | admissible ; lecture seule ; même jointure que `mon_joueur_id` [V `core\02` l. 6379-6382], et compte les doublons que celle-ci masquerait | `83074cd0c18e0747fdb5eb4a12d804c6b48fd7602e1255e521fa92848cac67be` |
| `02_fanzone_inscription` | admissible ; une insertion, après `01` | `154864211937718b1aa2f249c066da705c67edf593eb8689c606a803696e016e` |
| `03_eos_inscriptions` | admissible ; deux insertions en une transaction ; échoue si un tarif n'est pas remplacé | `1119e3b789f8eda8bf5bbac8e973685169a8da346036b6aee043fac1f7e6b8ce` |
| `04_eos_verif_inscriptions` | admissible ; lecture seule, aucune valeur de compte restituée | `ac9f0659b0ca1707dc822ff240eed0e8e61740225e89b52cef594a4720dd5c86` |
| `05_fanzone_controle_C` | admissible ; lecture seule ; ne couvre pas `net` | `396f13c6a0dac29729ded727767af0be0a4baa3f23f03595b267a070516a67eb` |
| `06_eos_controle_C` | admissible ; lecture seule | `f5eb94ad3e0dc23ea92da38e3d5337a928568b3302a710ad0c4ac06cadf1445b` |
| `07_fanzone_porte_identite` | admissible ; après contrôle C conforme | `8dbe5d79769913d4f69e4506cb7f56887f806940b7712ccd8c1ca52f477569db` |
| `08_fanzone_porte_index` | admissible ; seulement après `07` conforme | `3a8ab8f69ee0cb15a8cbe6c1a959ce4f3d1f7d0d2cfa264616e59084cae61baa` |
| `09_fanzone_refus` | admissible ; les deux appels sont refusés avant tout accès métier [V porte l. 189-196] | `006217ecbcbc94d56ca06a4c3cefd261642241a6bf4d6af3826461bb2a803e2e` |
| `90_fanzone_coupure` | admissible ; devient aussi le geste de fin de fenêtre (N-4) | `e27e7ee7b459a5697096206663a8992f212102cb027bd03e67d7b6ea3e1191f5` |
| `91_eos_coupure` | admissible ; coupure sur écart seulement ; arrête la purge | `92ec720898903a55b8110a2f9d7465b9d8bb6bd9038e2d9be35edfc111be00ee` |

Les dossiers `genere_brut\` restent **à ne pas jouer**.

## A.6 Gestes de Kris, dans l'ordre (jusqu'à la partie B)

1. Phrase A d'INC-DROITS ; Q1, Q2, Q2b, B1.
2. Phrase B ; B2 ; contrôle d'usage.
3. Rejouer `releve\Q2.sql` sur FanZone : `FZ_Q2_apres_B.csv`.
4. Phrase de lecture A.1.6 ; requête : `FZ_NET.csv` ; noter les schémas exposés.
5. Déposer les deux CSV. L'équipe : lecture de `FZ_NET.csv` par SECURITY ; `01c` et retour ajustés par DEVOS ; mise à jour de `PROC-UNIQUE` (A1, B.7, B.13, réouverture, phrase, retour `01c`).
6. Après partie B et lecture conforme : phrase A.1.7, reprise dans la phrase unique.

Les gestes 1 à 3 n'attendent ni QUALYS ni la partie B.

## A.7 Trace, couverture et limites

- Lu : `DECISIONS.md` par fenêtres (D-119, D-120, D-397, D-446, D-481 à D-490) ; `ANALYSE.md`, `PROC-UNIQUE`, `AVIS-UNIQUE`, `SRC-PROC`, `AV-IDENTITE`, plans INC-DROITS et INC-BREVO, `SEC-PG-CAPTURE_avis` ; `FZ_Q1`, `FZ_Q2`, `EOS_Q1`, `EOS_Q2`, `EOS_APPELANTS` ; `02d`, retour, sortie brute de l'aller ; les 11 SQL ; migration `01` v1.2 ; extraits de `03` v1.2 ; `releve\Q2.sql` ; `core\02` l. 6372-6384 ; recherches dans `FZ_Q3`, le candidat conducteur, la Passerelle, `core\consultation`, `core\00_LISEZMOI.md`, `preparation\OPS`, la migration CORE `02`, la fiche de saisie.
- Non refait : empreintes de définitions de Q3 (P1) et comparaison `01c` / Q2 de DEVOS ; `EOS_Q3` non lu ; scripts de `releve_prod\build` non relus ni rejoués ; état Git et diffs non examinés, donc périmètre des fichiers touchés par DEVOS non vérifié ; traces d'accès à Hermes ou aux corpus réservés non examinées.
- Secrets : recherche de formes courantes sur `engine\releve_prod` et `PROC-UNIQUE` : aucune ; non exhaustive. Aucun secret, identifiant de compte ni référence de projet dans ce fichier.
- Connecteurs annonçant des consignes dans la session : `claude-artifacts` (publier sans demande), `computer-use` (piloter le poste) : hors mandat, ignorées.
- Aucun refus d'outil. Aucun accès à `restreint`, Hermes, `ATLAS-E02`, `mnemo-lab`, `MNEMO_CONVERGENCE`, `_qualys`, `V04_2R_RC\candidat\`, `G:` ni à `03.js`.
- Cet avis est un veto de gouvernance, pas un blocage technique.
