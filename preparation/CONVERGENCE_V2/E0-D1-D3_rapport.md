# E0-D1 (APP-4) et E0-D3 (préparation mémoire) : rapport DEVOS

- **Date** : 03/12/2026. **Mandant** : ZEUS, GO 3 ; D-148, D-152, D-154, D-166, D-173, D-186, D-193 à D-195, D-197, D-200. **Branche** : `eng/v2-app4` ; code du premier passage au commit `d28490e`, premier complément commité après `SEC-CARNET_avis.md`. La mission E0-D1-C3 (D-200) décrite aux §4, §6 à §8 et §10 est **non commitée**, non fusionnée, non qualifiée.
- **Statut** : D1 complété (table mémoire à trois profils) ; D3 écrit (scripts proposés, jamais exécutés) ; remarque `g4` de D-118 instruite, non corrigée. APP-4 refusé par QUALYS (`QUAL-APP4.md`, motif unique) ; correction E0-D1-C4 (D-216, D-222) décrite au §11. **En attente de requalification QUALYS ; aucun commit de C3 ni de C4.** Les §6 à §8 donnent l'état après C4.
- **Limite levée sur le papier** : l'appelant connaît désormais les jetons des deux sessions V2 lues (§4). Lecture réelle jamais essayée.
- Hors ligne seulement. Aucun accès n8n, PostgreSQL ou modèle ; aucun envoi, fusion ni chargement.
- **MCP** : des notices de serveurs sont injectées dans le contexte, aucune suivie ; aucun outil `mcp__` appelé.

## 1. Arrêts et reprise

| Moment | Fait | Écart de ma part |
|---|---|---|
| Premier passage | refus du classifieur (« Unauthorized Access ») sur une recherche de noms par `git ls-files` filtrée, sur tout le dépôt | oui : sans sous-dossier ni fichier nommé. D3 non livré à ce stade |
| Deuxième passage (D-173, phrase M) | refus sur une dernière commande contenant `git config --list` (D-186) | oui : instruction interdite par le mandat |
| Reprise (D-195) | un programme par appel ; commandes refusées ni rejouées ni reformulées ; aucun refus d'outil | voir §9 |

## 2. D1 : ce qui est construit

| Objet | Contenu |
|---|---|
| Profils | `PROFILS_CONV`, table fermée de « Garde campagne » : `conv_temoin` = `redaction` + `comprehension_v04` ; `conv_releve` = `conv_temoin` + `releve_v04` ; `memoire`, `memoire_v2_a1`, `memoire_v2_a2` = drapeaux de `redaction` (dont `controle_contexte`) |
| Campagnes | `CAMP-CONV-*` : `ENV-BENCH` imposé par le code ; autre rattachement dans Paramètres : refus `campagne_conv_hors_env_bench` ; les trois profils neufs refusés ailleurs (`profil_reserve_campagne_conv`) |
| Réservation | table `RESERVATIONS` de « Préparer l'appel » : profil vers `session_id`, `tour_id`, `jeton` ; ces valeurs remplacent celles de la requête ; `memoire_e1 = true` ; `SESSIONS_FIXTURE` : chaque profil n'admet que sa session nommée, toute autre refuse le tour sans coût |
| Table livrée | `memoire` : M2_01, `s-e1-a-f1` (inchangé) ; `memoire_v2_a1` : `s-e1-v2-a-f1` (essais M-1 à M-7, M-9, M-10) ; `memoire_v2_a2` : `s-e1-v2-a-f2`, fiche à texte hostile (M-8). Comparées aux scripts sources par les tests, proposition et version d'exécution. Aucun profil pour `s-e1-v2-b-f1` : B est le témoin d'isolation de M-6, jugé en lisant A |
| Jeton | « Mesurer » retire les clés `jeton` et `jeton_tour` et remplace toute occurrence de la valeur avant toute lecture et toute coupe, puis sur la sortie finale ; trouvée hors de ces clés : anomalie `jeton_expurge` |
| Inchangés | « Paramètres », « Entrée du conducteur », structure du workflow, `outils\campagne.ps1`, appelant en service, candidats, banc QR |

### Emplacements des jetons de fixture (SEC-D173 §B.4 ; aucune valeur recopiée ici)

| Fichier | Jeton M2_01 : ligne | Jetons V2 : lignes |
|---|---|---|
| `docs\reference\patrimoine\integration_mnemo_e1\M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql` (source, inchangé) | 45, 61 | aucun |
| `...\integration_mnemo_e1\v2\installation_M2_01\M2_01_fixtures_SYNTH-E1_EXECUTION_v_test_false.sql` (source, inchangé) | 45, 61 | aucun |
| `preparation\K2\campagnes\noeuds\preparer.js` | 46 | 44, 45 |
| `preparation\K2\campagnes\codes_noeuds_campagne.json` (construit) | 4 | 4 |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` (construit) | 131 | 131 |
| `preparation\CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` | aucun | 17, 18 |
| `preparation\CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` | aucun | 17, 18 |

Aucun autre fichier du lot du §8 n'en porte (script de session, formes avec et sans tirets, sans affichage). Le reste du dépôt n'a pas été balayé. Les diffs des fichiers porteurs ne doivent pas être affichés.

### Conditions E0-S1

| N° | État |
|---|---|
| B-1 | fait, table renseignée |
| B-2 | fait après C4 : liste fermée inchangée ; session et tour de la requête non transmis, y compris dans le champ dérivé `client_msg_id` (§11) ; chaîne `banc`, aucune identité, aucun `data` |
| B-3 | fait : garde, préparation et mesure comparées à APP-3 sur six couples profil et campagne |
| B-4, B-5 | faits : garde et seconde barrière ; échéance, `GO_CAMP_`, ouverture, plafond, prévisionnel inchangés |
| B-6 | fait pour la réponse (donc les fichiers de résultats) et le registre. Limites : les données d'exécution n8n conservent le jeton (admis, SEC-V2-C1 §3) ; une forme transformée ou déjà tronquée par le conducteur ne serait pas reconnue |
| B-7 | tests faits ; empreintes **proposées sur la branche**, pas sur `main` |
| B-8 | part appelant seulement (`releve_v04` par le seul `conv_releve`, chaîne `banc`) ; le refus dans le conducteur relève d'E0-D2 |
| B-9, B-10 | E0-D2 |

## 3. D3 : carnet synthétique V2 (proposé, jamais exécuté)

Dossier `preparation\CONVERGENCE_V2\carnet_v2\`.

| Script | Contenu |
|---|---|
| `V2_CARNET_01_application_*` | `SYNTH-V2-A` et `SYNTH-V2-B` : 5 carnets, 3 sessions `s-e1-v2-*` (bail 14 jours), 10 tours (plage 9200001 à 9200099) ; un engagement actif (« SYNTH-EX-A ») ; une ligne à texte hostile ; trois tables seulement ; arrêt si un identifiant existe ; empreintes R2, SYNTH-E1, registres et droits comparées |
| `V2_CARNET_02_retrait_*` | suppression aux identifiants exacts dans les trois tables ; arrêt sans rien supprimer si une écriture inattendue existe |
| `V2_CARNET_03_fumee_lecture.sql` | une seule instruction `SELECT` ; comptes et booléens, ni jeton ni contenu |
| `tests_hors_ligne_carnet_v2.js` | contrôles statiques |

`PROPOSITION_ESSAI_ANNULE` : `v_test := true` (tout est annulé). `EXECUTION_v_test_false` : ne diffère que par cette ligne.

## 4. Jetons du carnet V2 : constantes de fixture (D-200 ; SEC-CARNET §B)

Autorisation de Kris (D-200), mot pour mot : « En recette et pour le seul carnet synthétique V2, j'accepte que les jetons de ses sessions de test soient des constantes de fixture, écrites dans les scripts d'application et dans la table fermée de l'appelant, aux mêmes conditions que le jeton M2_01 ; ce ne sont pas des secrets d'authentification. Aucune autre valeur, aucune donnée réelle. Ces constantes ne doivent permettre aucun accès à un compte réel ou à la production. »

- Sessions lues (`s-e1-v2-a-f1`, `s-e1-v2-a-f2`) : constantes neuves, visiblement synthétiques, distinctes entre elles, des identifiants de fiche et de tout UUID de M2_01, dans les deux versions d'application (variables `ja1`, `ja2`) et dans la table de l'appelant. Aucune valeur recopiée ici.
- Session témoin `s-e1-v2-b-f1` (`jb1`) : **reste générée à l'exécution** (`gen_random_uuid()`), car aucun appelant ne la lit. Si QUALYS veut aussi lire B, il faudra une constante et un profil de plus.
- Bail de 14 jours, retrait et fumée inchangés. Aucune relecture en base, aucune saisie dans n8n.

### Garanties « aucun accès à un compte réel ni à la production »

| Garantie | Nature | Preuve hors ligne |
|---|---|---|
| Scripts : marqueur de recette, identité EOS Recette et rôle `postgres` exigés avant toute écriture | code SQL | test statique ; PostgreSQL non exécuté |
| Constantes posées sur les seuls membres `SYNTH-V2-A` (sessions `s-e1-v2-a-*`) ; scripts n'écrivant que SYNTH-V2 | données du script | test statique |
| Appelant : une session synthétique nommée par profil ; requête sans session, jeton ni identité transmissibles ; chaîne `banc` ; aucune identité ni `data` ajoutée | code du nœud | tests de comportement |
| Profils mémoire admis sur les seules `CAMP-CONV-*`, `ENV-BENCH` ; credential Postgres et structure du workflow inchangés | code du nœud | tests |
| Le jeton seul n'ouvre rien sans le rôle d'appel, et session et tour doivent concorder en base | base | [D] SEC-D173 §B ; non vérifié ici |
| La production ne contient aucune de ces lignes | base | non vérifiée ici ; les gardes empêchent le script d'y écrire |

Limites : ces garanties sur la base reposent sur les gardes et sur le geste de Kris ; la constante reste lisible au dépôt et dans les exécutions de banc (admis, SEC-CARNET §B).

### Changements d'attendus de test (à juger par QUALYS et SECURITY)

- Carnet : « trois jetons générés à l'exécution » devient « deux constantes et un générateur pour le témoin » ; « seuls UUID = identifiants de fiche » devient « emplacements admis » (fiches et les deux constantes, chacune une fois par application ; retrait et fumée : fiches seules). Contrôles neufs : forme synthétique, égalité avec la table de l'appelant, absence des autres fichiers du lot, gardes avant écriture et membres écrits. Contrôle `raise` et non-reprise de M2_01 conservés.
- APP-4 : « un seul UUID dans le code des nœuds » devient « les trois jetons de la table, distincts, un par ligne ». La session de la table fictive injectée par le test n'est plus un nom inventé mais celle que le code admet pour `memoire` (lue dans la table) ; tour et jeton restent fictifs. Contrôles neufs pour les deux profils V2 et pour le refus de toute autre session.
- Non prouvé : le comportement en PostgreSQL (aucune exécution).

## 5. Remarque 1 de QUALYS (D-118), champ `g4` : instruite, non corrigée

Constat sur lecture de `outils\pg_acces_commun.ps1` [V lecture, aucun essai] :

- `Get-PgDiagG4` (l. 825 à 861) lit toute ligne de la sortie d'erreur contenant le préfixe `NILS_G4_DIAG` ; rien ne distingue l'avertissement émis par l'enveloppe (l. 777) d'un avertissement émis par le contenu.
- Chemin du refus (l. 1235) : les jetons sont interprétés pour toute opération. Un contenu en `lire`, `executer` ou `synthetique` qui imite l'avertissement puis une erreur de garde G4 peut donc écrire de faux sous-contrôles dans la sortie et le champ `g4` (l. 1102). Le chemin d'erreur technique (l. 1243) est déjà limité à `verifier*`.
- **Elle relève du script d'accès.** Elle est petite.
- Proposition principale (WARNING repère) : un repère aléatoire par appel, distinct du nonce d'enveloppe (que le contenu peut relire dans `nils.enveloppe`), écrit dans le seul texte du `RAISE WARNING` et exigé par `Get-PgDiagG4`. [I] Conserve le détail des vrais refus G4 pour toutes les opérations.
- Repli plus court, conforme à la demande de SECURITY (SEC-PG-DIAG, remarque 1 et S-1) : appliquer en l. 1235 la même condition `verifier`, `verifier_ecriture` qu'en l. 1243. Coût : plus de détail G4 pour les autres opérations.
- **Aucun script d'accès modifié.** À faire avant toute ouverture de `synthetique` ou `executer`, sur mission distincte (tests et empreintes de `pg_acces` à reprendre). La voie du carnet V2 (script lancé par Kris) n'en dépend pas.

## 6. Empreintes proposées de l'appelant

- `workflow_appelant_campagne.json` : `f53a31c2c1602da9f646ed30106d668f63436cdb0cc33eb3c330001e22cb28d5` (C3, refusé : `4708e2f3…` ; avant C3 : `d3cabf4c…` ; à `d28490e` : `ad6ba4ff…` ; APP-3 : `132ea866…`).

| Nœud | Empreinte du code | État par rapport à APP-3 |
|---|---|---|
| Paramètres | `a39aba612a63462a4c7e3dfa46fa1be782513318fe7c2488f581eb15b5121787` | inchangé |
| Garde campagne | `eb8b4895130fb20bc7188a99791754014c975e3ca40a3dd31de8f00e7a76b1e9` | modifié (C3) |
| Préparer l'appel | `031179754c3387803449472386605fba76b3a709814b3ca572c85bcf06fbaec0` | modifié (C3 : trois profils, sessions nommées ; C4 : `client_msg_id`) |
| Entrée du conducteur | `8ae2aa1140cc0eae41f058307a42709ab80fe6268c0420a856bc0355a91bb848` | inchangé |
| Mesurer | `07ea7657d04dea6f922df2f8c8b9ff669b6d0913eda214723153bd7bda9cd000` | modifié |

## 7. Tests exécutés après C4 (résultats réels, copie de travail non commitée, HEAD `a13a674` selon QUAL-APP4)

| Suite | Résultat |
|---|---|
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` (existante) | 344 OK, 0 échec |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (existante) | 1366/1366 |
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | 99 OK, 0 échec (95 à C3 ; nouveaux contrôles sur le code C3 avant correction : 96 OK, 3 échecs) |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` (inchangé) | 11 OK, 0 échec |
| `preparation\CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` (statique) | 32 OK, 0 échec (28 avant C3) |

Reproduction, un programme par commande, chemins complets sous `C:\NILS\nils-engine\.worktrees\app4` :

- `C:\NILS\outils-externes\node-v22.22.3\node.exe <chemin du fichier .js>`
- PowerShell : `& "<chemin du fichier .ps1>"`

L'appelant est régénéré pour C4 par `construire_appelant_campagne.js` (même Node) ; le test vérifie l'égalité sources, workflow et empreintes. La mutation des tests neufs n'est pas éprouvée au-delà des mutations qu'ils contiennent.

Non exécuté : SQL du carnet (aucun PostgreSQL), import, webhook réel, appel de modèle, `-SimulationSeule` sur des campagnes `CAMP-CONV-*`, lecture mémorielle réelle, tests des conducteurs (aucun fichier de `engine` modifié ici).

## 8. Fichiers modifiés par C3 et C4 (à commiter après requalification, par fichiers nommés)

SHA-256 des octets de la copie de travail. « J » : porte au moins un jeton de fixture.

| Fichier (sous `preparation\`) | J | SHA-256 |
|---|---|---|
| `K2\campagnes\noeuds\preparer.js` (C4) | **J** | `5a615e1743ea6d1301b94ebb1d19f846a5235c2f4770ecb3ec359950176f973e` |
| `K2\campagnes\codes_noeuds_campagne.json` (C4) | **J** | `f69b0cef19f756032e21d8d91742415960c79aa8ddbb22b5d18222d680adf32d` |
| `K2\campagnes\workflow_appelant_campagne.json` (C4) | **J** | `f53a31c2c1602da9f646ed30106d668f63436cdb0cc33eb3c330001e22cb28d5` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` | **J** | `62332d98a3a579953edaee3ff2afa4565082c6b5d127d5f13b8b96a6ee7e136a` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` | **J** | `953d047b97194a27deefe82445e853ec7bd66e860d9e2ad1b111d94453d38fa0` |
| `K2\campagnes\noeuds\garde.js` | | `4048274c65b89ae7090b4ca708eb7d62802f6b377d415f7e723aa38258d58d34` |
| `K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (C4) | | `cc3d65f46e6cc77f8e1ba88a7f82579f106b105545c91d78dffc0429954b755a` |
| `K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` | | `41f44019281beaf4a2278a16c01fbb6a7c764a93860a341b7b54a10e583800c5` |
| `K2\campagnes\tests_hors_ligne_app4.js` (C4) | | `0a2e6453414d99b881e358517660daffe12aa3ba9e1ce3f6b3e7736c3bc5c754` |
| `CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` | | `d8d0f7367bf12223ef800a695dd80b1b0c091127d9add80cbac82f030c9c36b5` |
| `CONVERGENCE_V2\E0-D1-D3_rapport.md` | | donnée dans le compte rendu à ZEUS |

Inchangés par C3 : `noeuds\mesurer.js`, `tests_hors_ligne_app4_acces.ps1`, les deux scripts de retrait et la fumée.

## 9. Écarts et limites

C3 : les valeurs neuves ont nécessairement figuré dans les appels d'édition qui les écrivent aux emplacements admis, et ont passé par la transcription ; elles ne sont dans aucune commande, aucun rapport, nom ou sortie de test. Leur absence du reste du dépôt n'a pas été cherchée (ce serait une recherche portant la valeur). La ligne M2_01 de `preparer.js` n'a pas été affichée. Les points 1 à 11 datent des passages précédents.

1. À la reprise, les deux suites PowerShell ont été lancées directement (`&`), sans l'option de politique d'exécution des commandes documentées auparavant. Les suites lancent elles-mêmes des sous-processus (PowerShell avec cette option et serveur simulé sur 127.0.0.1 pour la campagne ; `git show` pour les suites APP-4 et d'accès), comme aux passages précédents.
2. La lecture des scripts V2 pour les corriger a fait passer les trois anciennes constantes (jamais commitées, désormais supprimées) par la transcription.
3. Lectures hors des chemins nommés par la phrase M, pour retrouver les références : passages de `DECISIONS.md` dans l'arbre principal (D-118 à D-120, D-186 à D-195), avis et qualification PG-DIAG sous `preparation\OPS` ; deux recherches de motifs sur les `.md` de `preparation\CONVERGENCE_V2` (dossier nommé, récursif). Aucun corpus réservé ouvert.
4. La formulation du §5 est rétablie à la reprise sur relecture du code.
5. Une modification d'un fichier temporaire de session a été rejetée par l'outil d'édition faute de relecture préalable (précondition de l'outil, pas un refus de permission) ; relu puis modifié.
6. **Table de profils séparée** : les tests APP-2 et APP-3 énumèrent la liste fermée `PROFILS` ; les profils neufs sont dans `PROFILS_CONV`, couverts par la suite neuve seulement. À juger par QUALYS.
7. `CAMP-CONV-*` reste admise vers `ENV-BENCH` sans inscription dans `campagne_enveloppe` ; `PROCEDURE_AGENTS.md` non modifié.
8. Drapeaux attendus : `conv_temoin` : `comprehension_v04`, `controle_contexte`, `mesures_latence_v04`, `redaction_v04`, `savoir_modele_v04`, `selection_v04` ; `conv_releve` : les mêmes et `releve_v04` ; `memoire` : ceux de `redaction`. Noms de profils provisoires.
9. Aucun candidat portant `releve_v04` n'a été vérifié.
10. Réservation statique : un seul tour réservé ; `historique_entree.tour_id` et le registre portent le tour de la requête, le conducteur voit celui de la table. `session` et `historique` de la requête sont transmis comme avant.
11. Présence et bail des fixtures SYNTH-E1 en base : non vérifiés. Conseils non bloquants d'E0-S1 §4 non appliqués.

## 10. Suite et gestes de Kris

1. **SECURITY** : contrôle de secrets (emplacements admis du §8), périmètre, garanties du §4, texte et empreintes des scripts V2.
2. **QUALYS** (E0-Q3), puis **SECURITY** (E0-S2).
3. **DEVOS** : commit par les fichiers nommés du §8, après ces contrôles ; fusion sur décision de ZEUS.

### Installation (Kris, en recette seulement, aucun agent)

1. Vérifier l'empreinte des scripts relus (§8), sur la version fusionnée. Ouvrir l'éditeur SQL du projet **EOS Recette**, rôle `postgres`. Aucun autre projet, jamais la production.
2. Lancer `V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` tel quel. Attendu : erreur `TEST_ANNULE`. Toute autre erreur (dont `STOP`) : s'arrêter, ne rien corriger, ne pas recopier le détail de l'erreur sans l'avoir relu (il peut citer une ligne, jeton compris).
3. Sur son GO : `V2_CARNET_01_application_EXECUTION_v_test_false.sql`, une fois. Le bail court **14 jours** à partir de ce lancement.
4. `V2_CARNET_03_fumee_lecture.sql` : toutes les lignes conformes.
5. Appelant : après fusion sur `main`, remplacer le contenu de l'appelant par APP-4 par la voie habituelle (script d'accès, E19). Aucune saisie de jeton ni de session dans n8n.
6. Ouvrir une campagne `CAMP-CONV-*` (échéance, `GO_CAMP_`). Profils : `memoire_v2_a1` (carnet principal), `memoire_v2_a2` (texte hostile), `memoire` (SYNTH-E1). La requête garde un `session_id` et un `tour_id` quelconques : la table les remplace.

### Retrait (Kris, en recette)

1. Fermer la fenêtre de l'appelant.
2. `V2_CARNET_02_retrait_PROPOSITION_ESSAI_ANNULE.sql` (attendu : `TEST_ANNULE`), puis `V2_CARNET_02_retrait_EXECUTION_v_test_false.sql`. Arrêt sans rien supprimer si une écriture inattendue existe : revenir à ZEUS.
3. Sans retrait, le bail de 14 jours ferme la lecture [I]. Réinstaller après expiration demande le retrait d'abord (l'application s'arrête si les identifiants existent).
4. La table de l'appelant garde les constantes après le retrait : sans ligne en base, elles ne réservent rien [I]. Les enlever demande une nouvelle version de l'appelant.

## 11. E0-D1-C4 : correction après le refus QUALYS (D-216, D-222)

- **Cause** : « Préparer l'appel » calculait `client_msg_id` à la construction de l'entrée, avec la session et le tour de la requête ; le bloc mémoire remplaçait ensuite `session_id`, `tour_id` et `jeton`, pas ce champ dérivé. Aucun test ne contrôlait les champs dérivés.
- **Correction** : dans le seul bloc mémoire, après la réservation, `client_msg_id` = `camp-<campagne>-<session de la table>-<tour de la table>`. Sans jeton. Les profils sans mémoire gardent le calcul précédent. « Garde campagne » et « Mesurer » inchangés.
- **Test** : quatre contrôles ajoutés à `tests_hors_ligne_app4.js`, aucun attendu existant modifié. Trois (un par profil mémoire) échouent sur le code C3 (96 OK, 3 échecs, avant modification du code) et passent après ; le quatrième vérifie que le champ des profils sans mémoire ne change pas.
- **Fichiers touchés par C4** : `noeuds\preparer.js`, `codes_noeuds_campagne.json`, `workflow_appelant_campagne.json`, `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`, `tests_hors_ligne_app4.js`, ce rapport. Les lignes porteuses de `preparer.js` ne sont pas modifiées.
- **Limite** : la réservation étant statique, tous les tours d'un même profil mémoire dans une même campagne ont désormais le même `client_msg_id`. Dans le candidat v0.4.2-r, ce champ n'apparaît qu'à la ligne 69 (recopie) [V recherche et `SEC-APP4-Q.md` §1.1] ; l'instance n'est pas vérifiée. Le nom de campagne, fourni par la requête, reste dans le champ.
- **Hors correction** : remarque `g4` non corrigée (mandat) ; `session` et `historique` inchangés (`SEC-APP4-Q.md` §1 : neutralisation non exigée, condition d'emploi §1.3).
- **Écart de ma part** : en début de mission, une lecture entière de `preparer.js` a affiché les trois lignes porteuses ; les valeurs des constantes de fixture ont donc passé par la transcription, contre la consigne. Elles ne sont recopiées dans aucune commande, aucun rapport ni autre fichier par cette lecture. Un diff de fichier porteur n'a pas été affiché.
- **Non exécuté** : épreuves QUALYS, SQL, import, webhook, modèle, lecture mémorielle réelle. Aucun commit.
- **Suite** : requalification QUALYS (E0-Q3), puis commit F-1 et fusion sous les conditions F-1 à F-6.

Autres : l'option `REVOKE` de SEC-V2-C1 §3 n'est dans aucun script et demande un accord distinct. Après fusion, le script d'accès refusera de modifier ou publier APP-3 (E19, testé). Faire échoir le bail de SYNTH-E1 après les essais. La réserve 1 de `SEC-CARNET_avis.md` (retrait et existence sur d'autres tables) reste à traiter avant toute capture sur V2.
