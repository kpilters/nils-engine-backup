# E0-D1 (APP-4) et E0-D3 (préparation mémoire) : rapport DEVOS

- **Date** : 03/12/2026. **Mandant** : ZEUS, GO 3 ; D-148, D-152, D-154, D-166, D-173, D-186, D-193 à D-195. **Branche** : `eng/v2-app4`, HEAD `a7a8949` ; code du premier passage au commit `d28490e`. Le complément décrit ici est **non commité**, non fusionné, non qualifié.
- **Statut** : D1 complété (table mémoire renseignée) ; D3 écrit (scripts proposés, jamais exécutés) ; remarque `g4` de D-118 instruite, non corrigée. **En attente du contrôle SECURITY avant commit.**
- **Limite bloquante pour MEM-L1 sur le carnet V2** : aucun appelant ne peut connaître les jetons V2 (§4).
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
| Profils | `PROFILS_CONV`, table fermée de « Garde campagne » : `conv_temoin` = `redaction` + `comprehension_v04` ; `conv_releve` = `conv_temoin` + `releve_v04` ; `memoire` = drapeaux de `redaction` (dont `controle_contexte`) |
| Campagnes | `CAMP-CONV-*` : `ENV-BENCH` imposé par le code ; autre rattachement dans Paramètres : refus `campagne_conv_hors_env_bench` ; les trois profils neufs refusés ailleurs (`profil_reserve_campagne_conv`) |
| Réservation | table `RESERVATIONS` de « Préparer l'appel » : `memoire` vers `session_id`, `tour_id`, `jeton` ; ces valeurs remplacent celles de la requête ; `memoire_e1 = true` |
| Table livrée | **renseignée** depuis M2_01, fixture `s-e1-a-f1` (ligne de session et tour en cours de la même fixture, comparées à la source par le test, proposition et version d'exécution) |
| Jeton | « Mesurer » retire les clés `jeton` et `jeton_tour` et remplace toute occurrence de la valeur avant toute lecture et toute coupe, puis sur la sortie finale ; trouvée hors de ces clés : anomalie `jeton_expurge` |
| Inchangés | « Paramètres », « Entrée du conducteur », structure du workflow, `outils\campagne.ps1`, appelant en service, candidats, banc QR |

### Emplacements du jeton de fixture (SEC-D173 §B.4 ; valeur jamais recopiée ici)

| Fichier | Ligne(s) | Nature |
|---|---|---|
| `docs\reference\patrimoine\integration_mnemo_e1\M2_01_fixtures_SYNTH-E1_PROPOSITION_NON_EXECUTEE.sql` | 45, 61 | source, déjà au dépôt |
| `...\integration_mnemo_e1\v2\installation_M2_01\M2_01_fixtures_SYNTH-E1_EXECUTION_v_test_false.sql` | 45, 61 | source, déjà au dépôt |
| `preparation\K2\campagnes\noeuds\preparer.js` | 43 | table (modifié, à commiter) |
| `preparation\K2\campagnes\codes_noeuds_campagne.json` | 4 | construit (modifié, à commiter) |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` | 131 | construit (modifié, à commiter) |

Parmi les quatorze fichiers du §8, seuls ces trois derniers la portent (contrôle par script hors dépôt, forme avec et sans tirets, sans affichage). Le reste du dépôt n'a pas été balayé. Le diff de ces trois fichiers ne doit pas être affiché.

### Conditions E0-S1

| N° | État |
|---|---|
| B-1 | fait, table renseignée |
| B-2 | fait : liste fermée inchangée ; session et tour de la requête jamais transmis ; chaîne `banc`, aucune identité, aucun `data` |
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

## 4. Jetons du carnet V2 : génération à l'exécution (SEC-V2-REFUS §3)

- Les trois constantes littérales neuves sont **remplacées** par `gen_random_uuid()` dans le bloc `declare`, dans les deux versions d'application. Aucune valeur au dépôt ; aucun `raise` ne les cite ; le retrait et la fumée n'en ont pas besoin. Les anciennes valeurs n'ont jamais été commitées.
- Contrôles statiques adaptés. Les deux anciens (« trois jetons distincts définis dans la seule application », « aucune valeur de M2_01 reprise ») deviennent cinq : trois générateurs dans la seule application ; une variable distincte par session en cours ; seuls UUID littéraux des cinq scripts = les trois identifiants de fiche, aucune chaîne de 32 hexadécimaux ; chaque variable employée à sa déclaration et aux deux insertions seulement, dans aucun `raise` ; aucune valeur de M2_01 reprise (conservé). Les 23 autres contrôles sont inchangés.
- Non prouvé : le comportement en PostgreSQL (aucune exécution). [I] En cas d'erreur d'insertion, le détail renvoyé par le serveur pourrait citer une ligne, jeton compris ; la transaction étant annulée, cette valeur ne réserverait rien.
- **Retour à SECURITY et Kris** : un jeton V2 devrait rester constant entre l'installation et l'appelant pour tout tour sur `s-e1-v2-*` (MEM-L1 complet, E0-H5 ; fumée réelle de `carnet_lire_pour_tour`). Aucune relecture en base n'est prévue et je n'ai inventé aucun mécanisme. En l'état, le carnet V2 est installable mais **aucun appelant ne peut le lire**. L'essai O-3 sur SYNTH-E1 n'est pas concerné.

## 5. Remarque 1 de QUALYS (D-118), champ `g4` : instruite, non corrigée

Constat sur lecture de `outils\pg_acces_commun.ps1` [V lecture, aucun essai] :

- `Get-PgDiagG4` (l. 825 à 861) lit toute ligne de la sortie d'erreur contenant le préfixe `NILS_G4_DIAG` ; rien ne distingue l'avertissement émis par l'enveloppe (l. 777) d'un avertissement émis par le contenu.
- Chemin du refus (l. 1235) : les jetons sont interprétés pour toute opération. Un contenu en `lire`, `executer` ou `synthetique` qui imite l'avertissement puis une erreur de garde G4 peut donc écrire de faux sous-contrôles dans la sortie et le champ `g4` (l. 1102). Le chemin d'erreur technique (l. 1243) est déjà limité à `verifier*`.
- **Elle relève du script d'accès.** Elle est petite.
- Proposition principale (WARNING repère) : un repère aléatoire par appel, distinct du nonce d'enveloppe (que le contenu peut relire dans `nils.enveloppe`), écrit dans le seul texte du `RAISE WARNING` et exigé par `Get-PgDiagG4`. [I] Conserve le détail des vrais refus G4 pour toutes les opérations.
- Repli plus court, conforme à la demande de SECURITY (SEC-PG-DIAG, remarque 1 et S-1) : appliquer en l. 1235 la même condition `verifier`, `verifier_ecriture` qu'en l. 1243. Coût : plus de détail G4 pour les autres opérations.
- **Aucun script d'accès modifié.** À faire avant toute ouverture de `synthetique` ou `executer`, sur mission distincte (tests et empreintes de `pg_acces` à reprendre). La voie du carnet V2 (script lancé par Kris) n'en dépend pas.

## 6. Empreintes proposées de l'appelant

- `workflow_appelant_campagne.json` : `d3cabf4cf7a102ef7b60c69b21f3e205eaf2cd1dbe12d9f0ae9c4488ee7a6555` (à `d28490e` : `ad6ba4ff…` ; APP-3 : `132ea866…`).

| Nœud | Empreinte du code | État par rapport à APP-3 |
|---|---|---|
| Paramètres | `a39aba612a63462a4c7e3dfa46fa1be782513318fe7c2488f581eb15b5121787` | inchangé |
| Garde campagne | `b1da0e024187934e927cfd8cd7fc6452b55bf7541729be881e792e8ccdd694f2` | modifié |
| Préparer l'appel | `9fdc9f5c151f95d25aecbb637ac5cb3bcf16b09356985e3ac3ae0b11b6bc804b` | modifié (table renseignée) |
| Entrée du conducteur | `8ae2aa1140cc0eae41f058307a42709ab80fe6268c0420a856bc0355a91bb848` | inchangé |
| Mesurer | `07ea7657d04dea6f922df2f8c8b9ff669b6d0913eda214723153bd7bda9cd000` | modifié |

## 7. Tests exécutés à la reprise (résultats réels, copie de travail non commitée)

| Suite | Résultat |
|---|---|
| `preparation\K2\campagnes\tests_hors_ligne_campagne.js` (existante) | 344 OK, 0 échec |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (existante) | 1366/1366 |
| `preparation\K2\campagnes\tests_hors_ligne_app4.js` | 72 OK, 0 échec |
| `preparation\K2\campagnes\tests_hors_ligne_app4_acces.ps1` | 11 OK, 0 échec |
| `preparation\CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` (statique) | 28 OK, 0 échec (25 avant la reprise) |

Reproduction, un programme par commande, chemins complets sous `C:\NILS\nils-engine\.worktrees\app4` :

- `C:\NILS\outils-externes\node-v22.22.3\node.exe <chemin du fichier .js>`
- PowerShell : `& "<chemin du fichier .ps1>"`

L'appelant construit n'a pas été régénéré à la reprise (aucune source de nœud modifiée ; le test vérifie l'égalité sources, workflow et empreintes).

Non exécuté : SQL du carnet (aucun PostgreSQL), import, webhook réel, appel de modèle, `-SimulationSeule` sur des campagnes `CAMP-CONV-*`, lecture mémorielle réelle, tests des conducteurs (aucun fichier de `engine` modifié ici).

## 8. Fichiers à commiter (après contrôle SECURITY, par fichiers nommés)

SHA-256 des octets de la copie de travail. « J » : porte le jeton de fixture.

| Fichier (sous `preparation\`) | J | SHA-256 |
|---|---|---|
| `K2\campagnes\noeuds\preparer.js` (M) | **J** | `21d629f235c4af3ca276d9738636e1d2970921ce5d0e6adc161bacb0c7d71300` |
| `K2\campagnes\codes_noeuds_campagne.json` (M) | **J** | `4e22c26b54e598c28730bd39413d30a95db617371db3d1983975c9f813df33d6` |
| `K2\campagnes\workflow_appelant_campagne.json` (M) | **J** | `d3cabf4cf7a102ef7b60c69b21f3e205eaf2cd1dbe12d9f0ae9c4488ee7a6555` |
| `K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (M) | | `135a8eac6427c38f6b78087abc911f0913d4b5d4b7c840dd15dc8c1e3ece1b8d` |
| `K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` (M) | | `6b4d1d494e38a6c444016f91c4d6e233d6a1b63b70186bcd4cb4c77f9e3392e6` |
| `K2\campagnes\tests_hors_ligne_app4.js` (M) | | `e373acd443c58eefc60be9168c4bc387821ec8734609cbd7d462f9b96aa950c0` |
| `K2\campagnes\tests_hors_ligne_app4_acces.ps1` (M) | | `3785f7e3c9f50fe444bf514622164028bad82e310de05a69bcffa24d01877666` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_PROPOSITION_ESSAI_ANNULE.sql` (neuf) | | `9603f4c2cd4ac60d4a21ce39d9ca25695ab70a949c88c4e2df94111c0571af3b` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_01_application_EXECUTION_v_test_false.sql` (neuf) | | `41ffbe8801af44fdfb4a8d2c1ee38b1103a68b8fa1225cb09ebd3101ec29802f` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_02_retrait_PROPOSITION_ESSAI_ANNULE.sql` (neuf) | | `26a496379b7ec2efd14bd3aaef4bb14e7e5acd5735e304171bb1e59e6cf02f6f` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_02_retrait_EXECUTION_v_test_false.sql` (neuf) | | `abcdfad0a8cf98538d0ef6153771c96adbc02bcb09e018ef29e621fc12db1a4f` |
| `CONVERGENCE_V2\carnet_v2\V2_CARNET_03_fumee_lecture.sql` (neuf) | | `70c9550df2fa70723429e77277a7280302614f69cbf787c9d6bfdbd56171d55c` |
| `CONVERGENCE_V2\carnet_v2\tests_hors_ligne_carnet_v2.js` (neuf) | | `b0e803268c80a07b9b81fa9de6b059478d1da95af57011e64489fde550cceaa9` |
| `CONVERGENCE_V2\E0-D1-D3_rapport.md` (M) | | donnée dans le compte rendu à ZEUS |

Déjà commités à `d28490e` et inchangés depuis : `noeuds\garde.js`, `noeuds\mesurer.js`.

## 9. Écarts et limites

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

1. **SECURITY** : contrôle de secrets, périmètre, B-1 à B-7 de SEC-D173 pour le jeton de fixture ; texte et empreintes des scripts V2.
2. **DEVOS** : commit par les fichiers nommés du §8, après ce contrôle.
3. **QUALYS** (E0-Q3) puis **SECURITY** (E0-S2) ; fusion sur décision de ZEUS.
4. **Kris, décision** (avec avis SECURITY) : comment un appelant connaîtrait un jeton V2 (§4), ou renoncer aux tours sur V2.
5. **Kris, en recette, aucun agent** : après relecture SECURITY, lancer `V2_CARNET_01` en essai annulé (attendu : erreur `TEST_ANNULE`), puis sur son GO la version d'exécution, puis la fumée (toutes les lignes conformes). Retour : `V2_CARNET_02`, essai annulé puis exécution. L'option `REVOKE` de SEC-V2-C1 §3 n'est dans aucun script et demande un accord distinct.
6. **Après fusion** : le script d'accès refusera de modifier ou publier APP-3 (E19, testé) : toute fenêtre demandera d'abord le remplacement de l'appelant par APP-4. Faire échoir le bail de SYNTH-E1 après les essais.
