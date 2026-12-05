# CONTRAT_ALPHA : chat NILS ENGINE permanent, sur environnement dédié

ATHÉNA, mission ALPHA-C, mandat ZEUS (D-506), 04/12/2026, **v2, proposé**. Rédaction seule : rien exécuté, rien connecté, aucun SQL essayé.
**v2** (ALPHA-C2, D-509) : redéploiement de la porte par `pg_alpha executer`. Passages modifiés, marqués **[v2]** : §2.1, §2.1.1 (neuf), §6.2, §6.3. Le reste est celui de la v1.
**L'accord de Kris (`PROPOSITION.md` §6) n'est pas donné : ce contrat prépare, il n'autorise rien.** Aucun contrat gelé ni `PROC-UNIQUE` modifié. Aucun code §8, registre, domaine ni intention créé.
Marques : [V] lu ce jour ; [D] déclaré par une pièce ; **[H]** non établi (surtout n8n) ; **O-n** choix ouvert (§8).

## 0. Faisabilité

Faisable sur pièces, **non essayé**, avec une restriction (neuf fonctions « mode A » de la porte fermées, §1.3) et un risque à juger (rôle de déploiement FanZone, §7). Alpha = Calendrier et rédaction ; EOS, DATA, mémoire restent coupés [D `BLOCAGES`]. Le conducteur `8b9b4b8f…` ne change pas : aucun code ni requête ; seules des valeurs de raccordement et des réglages diffèrent à l'import (§3.2).

## 1. Fichiers d'installation (`engine\alpha\bases\`, fichiers neufs)

Règles : un seul `begin;` et un seul `commit;` par fichier ; les `begin;`/`commit;` des sources sont retirés, rien d'autre n'y change ; tout écart annule tout ; aucun mot de passe, aucune valeur réelle ; repères `<…>` remplacés dans l'éditeur seulement. Sources : `M\` = `depot_cartes\core\consultation\corrections\migrations\`, `I\` = `engine\identite\migrations\`.

**Avant tout (D-486)** : `engine\releve_prod\sql\01_fanzone_verif_ma_fiche.sql`, inchangé, première requête de la séance. Une seule ligne, « c'est moi » ; sinon, ou en cas d'échec, arrêt. Ses colonnes restent non contrôlées.

### 1.1 FanZone : deux variantes

`ALPHA_FZ_A.sql` (geste B d'INC-DROITS **non fait**) et `ALPHA_FZ_B.sql` (**fait**). Kris joue A ; si elle s'arrête sur « PUBLIC déjà retiré », il joue B. La mauvaise variante s'annule d'elle-même par le précontrôle de sa `01c`.

| Ordre | Contenu |
|---|---|
| 1 | A : `M\…_01c_fanzone_definer_sans_public_NON_APPLIQUEE.sql` ; B : `engine\releve_prod\…_01c_…_apres_B_NON_APPLIQUEE.sql` |
| 2 | `I\…_01_fanzone_nils_consultation_v1_2_NON_APPLIQUEE.sql` |
| 3 | rôle de déploiement et porte (§1.3) |
| 4 | inscription du seul compte (`releve_prod\sql\02`, repère `<MON_COMPTE>`) |
| 5 | contrôles bloquants en blocs `DO` (§1.5) |
| 6 | **en dernier** (la porte met la transaction en lecture seule) : `consulter('<MON_COMPTE>', 'identite')` ; `ok` vrai et `joueur_id` égal à `<MA_FICHE>` (noté à la première requête), sinon exception |

### 1.2 EOS : `ALPHA_EOS.sql`

`M\…_02_eos_engine_NON_APPLIQUEE.sql`, puis `I\…_03_…_v1_2_NON_APPLIQUEE.sql`, puis `releve_prod\…_02d_eos_definer_sans_public_NON_APPLIQUEE.sql` ; rôle `nils_deploiement_eos` ; propriété du schéma `engine`, de ses tables et fonctions transférée à ce rôle (droits et politiques de `nils_engine` conservés) ; insertion `conducteur_comptes` (`<MON_COMPTE>`) ; contrôles (§1.5). **Les tarifs ne sont plus saisis par Kris** : POSÉIDON les insère ensuite (`ajuster`), source et date déclarées ; sans tarif, l'entrée refuse (`tarif_absent`). Jamais `02a`, `02c` ni `genere_brut\`.

### 1.3 La porte quand son propriétaire n'est plus `postgres`

**Faisable sur pièces** [D `ANALYSE` §5] : les 35 signatures appelées sont `SECURITY DEFINER`, propriétaire `postgres`. La porte n'a donc besoin que d'appeler, pas de lire les tables.

| Élément | Exigence |
|---|---|
| Rôle `nils_deploiement_fz` | `login noinherit nocreatedb nocreaterole noreplication`, 3 connexions, délais ; membre d'aucun rôle ; `postgres` en devient membre avec `set` et `inherit` (nécessaire au transfert en PostgreSQL 17 [H]) |
| Propriété (**O-3**) | fonctions `consulter` et `_appeler` seulement. Schéma et `comptes_alpha` **restent à `postgres`** ; `usage, create` sur le schéma au rôle ; `select` et politique de lecture sur `comptes_alpha`, aucune écriture. Plus étroit que « propriétaire du schéma » : propriétaire, il pourrait supprimer et recréer la liste des comptes |
| Droits hors schéma | `usage` sur `public` et `analytics` ; `execute` sur `analytics.mon_joueur_id()` et sur les 25 fonctions du **mode L** (**O-9**), signatures copiées de `01` v1.2. Rien d'autre |
| Filtre | une fonction mode L répondant au critère textuel d'écriture n'est pas accordée (signalée) ; si c'est `nils_calendrier` ou `mon_joueur_id`, tout s'annule |
| Précontrôle | les fonctions accordées sont `prosecdef`, propriétaire `postgres` ; après accord, `usage` et `execute` effectifs, sinon annulation |
| Droits par défaut | `alter default privileges for role nils_deploiement_fz revoke execute on functions from public` |
| **Mode A (O-1)** | **non accordé** : `merite`, `dossier`, `carte_tour`, `records`, `repartition_scores`, `zone_score`, `lecture_index`, `trajet_index`, `dossier_joueur` répondent en erreur de droit. Appelées hors de la porte, leurs écritures ne seraient plus annulées. Les ouvrir plus tard demandera une enveloppe à `postgres` qui annule toujours, donc un geste de Kris : hors de ce contrat |

La première exécution réelle est la seule preuve (propriété, `set_config`, droits sur `analytics`).

### 1.4 Rôle EOS

Mêmes attributs ; propriétaire de `engine` : migrations, listes, tarifs, purge, traces. Aucun droit hors `engine`. Même retrait des droits par défaut à `PUBLIC`.

### 1.5 Contrôle qui annule tout

| Rôle | Attendu, sinon exception |
|---|---|
| `nils_passerelle`, `nils_engine` | contrôle C (`releve_prod\sql\05`, `06`) : cinq `false`, 0 appartenance, `ecrivantes` 0 ; FanZone : `comptes_actifs` 1 |
| deux rôles de déploiement | aucun attribut ; membre d'aucun rôle ; **aucun** `insert, update, delete, truncate, references, trigger` (table ou colonne) sur une relation hors de son schéma ; aucune fonction `SECURITY DEFINER` écrivante (même critère) exécutable hors de son schéma ; `create` sur aucun autre schéma ; propriétaire d'aucun objet ailleurs ; `FZ` : aucune écriture sur `comptes_alpha` |
| exception nommée, FanZone seul | `net._http_response`, `net.http_request_queue` (hérités de `PUBLIC`, `pg_net` « à corriger », D-501). **À admettre par SECURITY**, sinon l'installation FanZone ne peut pas passer ce contrôle |

Limite : critère textuel ; une écriture faite par une fonction appelée n'est pas détectée.

### 1.6 Retour

| Fichier | Effet |
|---|---|
| `ALPHA_FZ_COUPURE.sql`, `ALPHA_EOS_COUPURE.sql` | `nologin` des deux rôles de la base, sessions arrêtées ; rien d'effacé |
| `ALPHA_FZ_RETOUR.sql` | coupure, retrait des droits du rôle de déploiement, contenu de `M\…_01b_…`, suppression du rôle. Destructif pour la porte et la liste |
| `ALPHA_EOS_RETOUR.sql` | **destructif et irréversible** : `03b` v1.2 puis `02c` : accord distinct |
| `01c` (variante jouée), `02d` | leurs retours existants, **sur régression seulement** ; geste B fait : jamais le `01c_RETOUR` de CORE |

## 2. Accès de déploiement (`outils\alpha\`, copies adaptées ; `outils\pg_acces*` et `n8n_acces*` inchangés)

Exécution depuis `C:\NILS\acces\` ; racine du dépôt en constante (elle ne se déduit plus du dossier du script) ; listes lues sur `refs/heads/main`. Secrets, remplis par Kris seul : `C:\NILS\restreint\alpha\pg\` (`pg_service.conf`, `pgpass.conf`, `supabase_ca.crt`, `politique_pg_alpha.json`) et `C:\NILS\restreint\alpha\n8n\` (`cle_api.txt`, `url_base.txt`, `jeton_banc.txt`, `politique_n8n_alpha.json` avec les identifiants de credentials). Journaux : `C:\NILS\journaux\alpha_pg`, `alpha_n8n`. `psql` 17 est présent [V].

`installer_alpha.ps1`, **lancé par Kris seul** : copie les quatre scripts, affiche leurs empreintes, crée les dossiers, demande les valeurs une à une (saisie masquée pour clé, jeton, mots de passe) et écrit les fichiers. Aucune valeur affichée.

### 2.1 `pg_alpha.ps1` (`-Agent POSEIDON|QUALYS`, `-Cible`, mêmes codes, journal, verrou, expurgation)

| Opération | EOS | FanZone |
|---|---|---|
| `verifier` | oui | oui |
| `lire` | SQL libre, transaction en lecture seule, annulée | **requêtes nommées seulement** (`-Nom`, textes fixes sur `main`) : contrôles, `comptes_actifs`, compte et fiche de l'Alpha, catalogue de `nils_consultation` (**O-2**) |
| `executer` | fichier listé par empreinte sur `main`, retour listé | idem |
| `ajuster` (remplace `synthetique`) | DML sur `engine` seul | n'existe pas |

QUALYS : `verifier`, `lire`. Gardes à la place du marqueur de recette, même transaction : G1 le schéma propre existe et ses objets attendus appartiennent au rôle ; G2 `current_user` ; G3 EOS = `engine.orch_tours` présent et `nils_consultation` absent, FanZone l'inverse ; G4 = contrôle §1.5 du rôle, rejoué à chaque appel. La tolérance `net` (FanZone) vaut pour la garde ; le script refuse tout texte contenant `net.` ou `request.jwt`, en plus des refus P10 existants (**[v2]** seule levée : §2.1.1). Refus de garde : arrêt.

#### 2.1.1 [v2] Redéploiement de la porte : seule levée de refus

Motif [V] : les deux fonctions de la porte (`01` v1.2) contiennent `set_config` et `request.jwt` ; sans levée, le rôle propriétaire (§1.3) ne peut pas les redéployer.

**Levés** : deux refus seulement, le motif P10 `set_config` et le refus `request.jwt`. **Seulement si toutes ces conditions tiennent**, sinon les deux refus s'appliquent :

| Condition | Exigence |
|---|---|
| Opération et cible | `executer` (avec ou sans `-Essai`), `-Cible FANZONE`, rôle `nils_deploiement_fz`, gardes G1 à G4 satisfaites |
| Fichier | empreinte exacte dans la liste lue sur `refs/heads/main` ; entrée marquée `"porte": true` ; type `migration` avec retour listé, ou type `retour`. La migration **et** son retour portent la marque et respectent chacun cette table. Marque sur une autre cible ou un autre type : liste invalide, arrêt |
| Forme, contrôlée par le script | sur le résidu de niveau supérieur (`Test-PgResidu`, mécanisme existant : commentaires, littéraux et corps `$…$` retirés), chaque instruction non vide commence par `create or replace function nils_consultation.consulter(` ou `create or replace function nils_consultation._appeler(`. Toute autre instruction (`do`, `select`, `grant`, `revoke`, `alter`, `drop`, autre objet) : refus. Aucun `set_config` n'est donc exécuté pendant le déploiement |
| Avant inscription sur `main` | tout changement de la porte : qualification QUALYS et avis SECURITY (grille D-491), portant sur les empreintes exactes de la migration et du retour. C'est une règle de mandat : le script ne vérifie que la liste |

**Restent refusés**, fichier marqué compris : `net.`, tous les autres motifs P10 (dont `SET ROLE`, `SET TRANSACTION`, `SET` en tête d'instruction, `COMMIT`, `ROLLBACK`, `RESET`), P9 (barre oblique inverse) et le contrôle du résidu (`BEGIN`, `END`). **`lire` et `ajuster` : aucun refus levé**, quels que soient la cible et le texte. EOS et fichiers non marqués : inchangés.

Aucun droit n'est ajouté. Changer une signature, ajouter ou supprimer une fonction, modifier des droits, le schéma ou `comptes_alpha` reste hors de cette voie. Le premier retour est la définition installée des deux fonctions, tirée de `01` v1.2 sans le reste du fichier.

### 2.2 `n8n_alpha.ps1` (`-Agent HEPHAISTOS|QUALYS`)

| Règle existante | Adaptation |
|---|---|
| Opérations | les 9 conservées, plus `appeler_banc -Banc conversation\|refus -Fichier` (POST sur deux chemins fixes, jeton lu par le script) et `sonder_entree` (requête **sans** authentification sur le chat, attendu : refus). QUALYS : lectures, `appeler_banc`, `sonder_entree` |
| Marqueur de recette, remplacé par « instance dédiée » | hôte différent de celui de l'instance partagée (comparé en interne, jamais affiché) **et** tout workflow de l'instance commence par `NILS ENGINE — `. Sinon refus, aucune écriture |
| E8 | préfixe seul ; plus de tag |
| E10 | cinq credentials au plus, identifiant et type : EOS, FanZone, OpenAI, jeton du banc (webhook seul), accès du chat (repli) |
| E11 | ajouts : `scheduleTrigger`, `splitInBatches`, `@n8n/n8n-nodes-langchain.chatTrigger` |
| E12 | cible dans l'instance ; une seule expression de plus, celle du nœud `Compétence`, dans `NILS ENGINE — Appels` seul |
| E13, E15 | hôte `api.openai.com` seul ; E15 maintenu, codes admis dans `engine\alpha\n8n\CODES_ADMIS_ALPHA.txt` sur `main` (les nœuds `require(` du conducteur) |
| E16 | webhook créable : `headerAuth`, jeton du banc, deux chemins fixes. Chat : `public` vrai seulement avec `n8nUserAuth` ou `basicAuth`, sur `NILS ENGINE — Chat` seul ; jamais sans authentification |
| E17, D-113 | conservés (exécutions enregistrées, MCP coupé, jamais `callerPolicy: any`) |
| E18, E19 (campagnes) | retirés |
| Expurgation | existante (clé, `authorization`, `cookie`, `set-cookie`), plus l'en-tête du jeton du banc |

Toujours refusés : credentials (lecture ou écriture), utilisateurs, variables, tags, suppression d'exécutions.

## 3. n8n, instance dédiée neuve (`engine\alpha\n8n\`)

### 3.1 Workflows

| Nom (`NILS ENGINE — …`) | Source, sans la modifier | Publié | Appelants |
|---|---|---|---|
| `Passerelle` | `passerelle\n8n\…v1_1_nils.json` | oui [H] | Calendrier, banc de refus pendant l'essai |
| `Calendrier` | copie de `competences\calendrier\candidat\` | oui [H] | Appels |
| `Appels` | **copie propre** tirée de `appels\patch\…INT-D3` et des deux codes `appels\noeuds\` ; cible Calendrier seule ; aucun ancien appelant. Le workflow actuel n'est ni lu ni touché | oui [H] | Conducteur |
| `Conducteur` | `conducteur\V04_2R_RAC\candidat\…rac_cand.json` | oui [H] | Chat, Banc conversation |
| `Chat` | variante neuve de l'entrée pilote | **oui, permanent** | aucun |
| `Banc conversation` | même chaîne que Chat, déclencheur webhook à jeton, message et conversation lus dans le corps | pendant les essais seulement (**O-4**) | aucun |
| `Banc refus` | `mise_en_service\banc\…banc_refus` avec déclencheur webhook | pendant les essais seulement | aucun |
| `Purge` | neuf : `scheduleTrigger` quotidien et un nœud Postgres `select engine.purger();`, texte exact, `nils_engine` | oui | aucun |

Le lancement manuel du Calendrier n'est pas repris : le premier calendrier se contrôle par `Banc conversation`. Ordre : créer, relever les identifiants, `modifier` pour les cibles et appelants, publier. Si l'API refuse `callerIds` [H], repli à juger par SECURITY : `workflowsFromSameOwner`.

### 3.2 Valeurs posées à l'import (seuls écarts admis avec les sources)

Identifiants et noms de credentials ; cibles `executeWorkflow` ; appelants ; noms ; réglages de conservation et MCP ; clés de réglages refusées par l'API [H] ; `webhookId` des déclencheurs web [H] ; compte et fiche ; tarifs ; `identite_imposee_porte`. Un outil de réglage lit un fichier de valeurs **hors dépôt** et écrit **hors dépôt**. Compte et fiche : lus par la requête nommée FanZone (§2.1), jamais écrits au dépôt ni dans un compte rendu. `identite_imposee_porte` reste `false` jusqu'à : `Banc refus` conforme, `sonder_entree` refusé, `comptes_actifs` 1.

### 3.3 Conversation permanente et identité

`Chat` : `public: true`, authentification **`n8nUserAuth`** [H] (**O-5** ; repli `basicAuth`, mot de passe posé par Kris). L'authentification vaut identité **si Kris est le seul utilisateur de l'instance** ; tout second utilisateur coupe cette garantie. Identité par constantes serveur seulement ; liste ENGINE et `comptes_alpha` : son seul compte. Rendu de la réponse sur la page de chat [H] ; une nouvelle page ouvre une nouvelle conversation [H].

### 3.4 Budget (remplace l'enveloppe par séance et la référence de GO)

`go_ref` = `ALPHA-PERMANENT`. La dépense lue par l'entrée porte déjà sur **tous les tours conservés du membre**, toutes conversations [V `adaptateur_etat.js`, requête `lire`] : avec la purge, `enveloppe_usd` devient un plafond glissant d'environ 30 jours, sans SQL neuf. Valeur : 5 USD au plus (garde gelée) (**O-7**). Plafond de tour : au moins deux fois le plancher. Les bancs consomment la même enveloppe. **La protection réelle reste le plafond mensuel chez le fournisseur.** Limites inchangées : tour libéré non compté ; voie directe sans plafond avant l'appel ; coût inconnu : la conversation concernée s'arrête.

### 3.5 Conservation, purge

Exécutions enregistrées et lisibles par les agents (diagnostic), 30 jours au plus : réglage **au niveau de l'instance**, par Kris [H : variables d'environnement si auto-hébergée, ou durée de l'offre]. Si l'instance ne le permet pas : écart à rapporter avant publication du chat. Base : purge à 30 jours (workflow `Purge`) ; contrôle de retard par `pg_alpha lire` (tours de plus de 31 jours : 0).

### 3.6 Ce qui reste à Kris côté n8n

Créer l'instance, son seul utilisateur et la clé d'API ; saisir tous les secrets dans les credentials ; durée de conservation ; relever les identifiants de credentials. [H] : qu'aucune API ne les remplace utilement, qu'aucune exécution manuelle ne soit possible par l'API, publication des sous-workflows, comportement des listes d'appelants.

## 4. Lot de réglages Claude Code (`preparation\AUTONOMIE\reglages\`, jamais appliqué par un agent)

| Fichier | Contenu |
|---|---|
| `settings.json.prepare` | réglage projet actuel complet, plus : `allow` limités à `pg_alpha.ps1` (POSEIDON, QUALYS) et `n8n_alpha.ps1` (HEPHAISTOS, QUALYS) sous `C:\NILS\acces\` [H : syntaxe] ; `deny` d'édition de `C:\NILS\acces\**`. **Aucun `deny` retiré ou affaibli ; aucune règle large ; aucun mode sans contrôle.** `installer_alpha.ps1` n'a aucune règle `allow` |
| `reglage_utilisateur_autoMode.json.prepare` | description factuelle de l'environnement ENGINE dédié (`autoMode.environment`) |
| `hephaistos.md.prepare`, `poseidon.md.prepare`, `qualys.md.prepare` | accès Alpha, GO ALPHA, interdits maintenus |
| `zeus.md.prepare`, `security.md.prepare` | blocs D-491 et D-505, corrections de `zeus.md` (`AVIS-UNIQUE-2B` §8), D-376 modifiée pour le seul environnement dédié |
| `APPLIQUER.md` | sauvegardes, commandes de copie, retour, témoins après redémarrage (un appel permis ; édition de `C:\NILS\acces` et lecture du dossier de secrets refusées) |

## 5. Gestes de Kris

### 5.1 Dès maintenant, sans attendre les fichiers
1. Créer l'instance n8n dédiée (hébergement : **O-6**), un seul utilisateur, double authentification ; régler la conservation des exécutions à 30 jours ; créer la clé d'API et la garder hors de toute conversation.
2. Chez le fournisseur du modèle : une clé propre à ENGINE et un plafond mensuel ; créer le credential OpenAI dans la nouvelle instance.
3. Télécharger le certificat d'autorité des deux projets ; noter hors dépôt son identifiant de compte FanZone.
4. À part, urgent, hors ENGINE : INC-DROITS (le geste C après la `01c`).
5. Arbitrer le §8, puis dire la phrase d'accord (à compléter par SECURITY, §7).

### 5.2 Une seule séance d'installation (arrêt au premier écart)
1. Appliquer le lot de réglages (`APPLIQUER.md`).
2. FanZone : requête « c'est ma fiche » ; noter la fiche.
3. FanZone : coller `ALPHA_FZ_A` (ou B), deux repères ; vérifier un usage courant de l'application.
4. EOS : coller `ALPHA_EOS`, un repère ; vérifier que le chat actuel répond.
5. Vérifier qu'aucun des deux schémas n'est exposé par l'API des projets.
6. Poser les quatre mots de passe (`\password`).
7. n8n : créer les credentials `FanZone — nils_passerelle`, `EOS — nils_engine` (test réussi) et le jeton du banc.
8. Lancer `installer_alpha.ps1` et répondre aux demandes (adresse, clé, jeton, connexions, deux mots de passe de déploiement, identifiants de credentials, certificats).
9. Redémarrer Claude Code ; les agents jouent les témoins.

Ensuite, la Factory : vérifications, tarifs, imports, publications, refus, premier calendrier. Kris ouvre alors le chat et converse ; il confirme que le calendrier servi est le sien (sinon coupure).

## 6. Mandats, critères, revues

Local, hors ligne, valeurs inventées ; aucun fichier existant modifié (conducteur, export gelé, CORE, candidats, scripts d'accès) ; arrêt au premier refus. **Ne pas lancer** `empreintes.js --verif` ni `essais_mise_en_service.js`, ni obtenir autrement leur résultat (aucune comparaison des sources à `EMPREINTES.txt` ou aux valeurs d'`AVIS-UNIQUE-2B`) ; aucun contrôle des colonnes de `sql\01` ; aucun accès à `core\02`.

| Mandat DEVOS | Fichiers (aucun commun) |
|---|---|
| **A : bases et accès base** | `engine\alpha\bases\` (assembleur, sept SQL du §1, essais, empreintes des seuls fichiers produits) ; `outils\alpha\pg_alpha.ps1`, `pg_alpha_commun.ps1`, `pg_alpha\` (liste, requêtes nommées, modèle de politique, essais) ; `outils\alpha\installer_alpha.ps1` ; `preparation\AUTONOMIE\SEANCE.md` (§5 avec les commandes) |
| **B : n8n et réglages** | `engine\alpha\n8n\` (assembleur, workflows du §3.1, outil de réglage, codes admis, essais) ; `outils\alpha\n8n_alpha.ps1`, `n8n_alpha_commun.ps1`, `n8n_alpha\` ; `preparation\AUTONOMIE\reglages\` |

Interface fixée entre A et B : noms des quatre scripts, dossiers et fichiers du §2 ; schéma de `politique_n8n_alpha.json` publié par B dans `n8n_alpha\`, lu tel quel par l'installateur de A.

### 6.1 Critères DEVOS (hors ligne)
1. A : assemblage identique deux fois ; hors lignes ajoutées et `begin;`/`commit;`/`set transaction` retirés, chaque source est présente à l'octet ; une seule transaction ; porte en dernier ; ni mot de passe ni uuid ; ni `02a`, ni `02c`, ni `genere_brut`.
2. A : liste d'`execute` = les 25 fonctions mode L et `mon_joueur_id`, aucune du mode A.
3. B : conducteur à 53 nœuds, différences avec la source limitées au §3.2 ; aucun identifiant de l'instance d'origine dans les sorties réglées ; codes d'`Appels` égaux à `appels\noeuds\` ; aucun déclencheur web sans authentification.
4. Scripts : essais sur `psql` et transport simulés, clé fictive ; chaque refus du §2 a un essai ; originaux inchangés (`git diff` vide sur eux).
5. Réglages : la liste `deny` actuelle est incluse entière.
6. SQL réel et n8n : déclarés **non essayés**.

### 6.2 Critères QUALYS (ciblés ; verdict requis, identité et droits)

| Cas | Attendu |
|---|---|
| fichiers FZ : mauvaise variante, repère non remplacé, fiche différente, droit d'écriture simulé | annulation totale (lecture du SQL ; exécution sur PostgreSQL local jetable si le mandat le permet, sinon « non essayé ») |
| rôle de déploiement : écriture métier, `comptes_alpha`, mode A | aucun droit accordé |
| `pg_alpha` : autre cible, SQL libre FanZone, `net.`, `request.jwt` (hors §2.1.1 **[v2]**), fichier non listé, `ajuster` hors `engine` | refus |
| **[v2]** fichier porte marqué et conforme, et son retour (`psql` simulé) | admis ; texte envoyé inchangé |
| **[v2]** `set_config` ou `request.jwt` : par `lire` ou `ajuster`, fichier non marqué, copie modifiée du fichier marqué ; marque sur EOS ou autre type | refus |
| **[v2]** fichier marqué : instruction autre que les deux `create or replace function` (dont `select set_config`, `do`), `net.`, `commit`, retour absent de la liste | refus |
| `n8n_alpha` : instance partagée, workflow étranger présent, chat sans authentification, credential ou hôte hors liste, QUALYS en écriture | refus |
| sorties de `execution` avec cookie, jeton, clé inventés | expurgés |
| entrées neuves au banc local : autre uuid dans le message ou le corps du banc | identité inchangée |
| budget : dépense de deux conversations, enveloppe atteinte | cumul commun, refus avant appel |

### 6.3 Points SECURITY
1. Rôle FanZone (§7, E-2), tolérance `net`, filtre textuel, `SQL` par requêtes nommées.
2. Rôle EOS : traces, liste ENGINE modifiable, destruction possible.
3. Chat publié, `n8nUserAuth` ; banc à jeton qui converse au nom de Kris.
4. Exécutions lisibles (compte, fiche, calendrier, requêtes au modèle) transmises aux agents.
5. `n8n_alpha`, règles `allow`, dossier protégé, installateur.
6. Avis écrit permanent remplaçant D-376 sur l'instance dédiée ; D-376 entière ailleurs.
7. Phrase d'accord complétée (§7, E-1 à E-3). Grille D-491 : seul le Critique bloque ; non fait reste « non fait ».
8. **[v2]** Levée du §2.1.1 : (a) une porte redéployée peut retirer la lecture seule, le contrôle de `comptes_alpha` ou le refus d'identité fournie, ou se déclarer un autre compte : le script n'en voit rien, seules la revue et l'empreinte le couvrent (E-2, E-3) ; (b) suffisance du contrôle textuel de forme ; (c) `create or replace` reprend les attributs écrits au fichier : vérifier à chaque revue `security definer`, `search_path`, `lock_timeout` ; (d) faut-il en outre borner dans les corps les réglages posés aux quatre actuels (`transaction_read_only`, `request.jwt.claims`, `request.jwt.claim.sub`, `request.jwt.claim.role`), non exigé ici ; (e) l'inscription sur `main` vaut autorisation et les conditions de revue ne sont pas vérifiées par le script (E-5).

## 7. Écarts, impossibilités, limites

| N° | Constat |
|---|---|
| E-1 | Mode A fermé : Mérite, dossier, records et lectures d'index ou de scores ne s'intégreront pas sans un geste de Kris et un contrat de plus |
| E-2 | Le détenteur du mot de passe `nils_deploiement_fz`, en SQL direct, peut **sans même modifier la porte** se déclarer un autre compte et lire par les fonctions accordées, et user de `pg_net`. Plus large que la phrase de `PROPOSITION` §6. Les refus de `pg_alpha` sont des contrôles de script, pas des droits |
| E-3 | « Aucune écriture métier » est tenu sur les droits directs ; non garanti pour une écriture indirecte d'une fonction accordée, ni pour la porte réécrite qui appellerait une fonction ouverte à `PUBLIC` |
| E-4 | Le rôle EOS peut détruire `engine` et ajouter un compte à la liste ENGINE : « irréversible » et « nouveaux utilisateurs » restent à Kris par règle seulement. La liste FanZone protège les données |
| E-5 | Même compte Windows : scripts et secrets non isolés. Aucune règle `allow` ne garantit l'absence de refus. Un refus arrête, sans contournement |
| E-6 | Non fait par les agents : les deux commandes refusées (l'inchangement des sources depuis ID-Q n'est donc pas revérifié), colonnes de `sql\01`, tout SQL, tout n8n |
| E-7 | L'accès « lecture métier pseudonymisée » (C4, ACC-FACTORY) n'est **pas** dans cette séance : préalables et gestes propres (**O-8**) |
| E-8 | `PROPOSITION` annonce deux fichiers : trois existent côté installation (deux variantes FanZone), Kris en colle deux |
| E-9 | Conducteur : libellé `sceau.source`, constante de comptes historiques, nom d'origine du workflow inchangés |
| E-10 | `PROC-UNIQUE`, `AVIS-UNIQUE-2B` et sa phrase ne couvrent pas cet environnement : avis neuf ; ils restent intacts |

## 8. Choix ouverts (arbitrage de Kris ; aucun n'est arbitré)

| N° | Choix | Proposition | Autre voie |
|---|---|---|---|
| O-1 | mode A de la porte | fermé pour l'Alpha | enveloppe à `postgres` ajoutée à l'installation (contrat et qualification de plus) |
| O-2 | SQL de lecture FanZone | requêtes nommées | SQL libre, risque E-2 accru |
| O-3 | propriété FanZone | fonctions seules ; schéma et liste à `postgres` | schéma entier, comme écrit dans `PROPOSITION` |
| O-4 | bancs à jeton | publiés pendant les essais seulement | aucun banc : Kris lance les essais |
| O-5 | accès au chat | `n8nUserAuth` | `basicAuth` |
| O-6 | hébergement de l'instance | celui qui permet conservation à 30 jours et déclencheur de conversation | à choisir par Kris |
| O-7 | enveloppe | 5 USD sur 30 jours glissants, plafond fournisseur égal ou proche | autre valeur inférieure |
| O-8 | lecture pseudonymisée | séance ultérieure | l'ajouter à la séance |
| O-9 | étendue des droits de la porte | les 25 fonctions mode L, pour intégrer ensuite sans geste | `nils_calendrier` et `mon_joueur_id` seuls : lecture élargie moindre, un geste par compétence |
