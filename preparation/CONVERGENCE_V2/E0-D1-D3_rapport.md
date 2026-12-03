# E0-D1 (APP-4) et E0-D3 (préparation mémoire) : rapport DEVOS

- **Date** : 03/12/2026. **Mandant** : ZEUS, GO 3 ; D-148, D-152, D-154, D-166. **Branche** : `eng/v2-app4`, départ `63209ac`, code au commit `d28490e`. Non fusionné, non qualifié.
- **Statut** : **D1 livré, incomplet sur un point** (tour et jeton de la table mémoire non renseignés). **D3 non livré** (arrêt sur refus d'outil).
- **MCP** : aucun outil `mcp__` n'est dans ma liste de fonctions appelables ; des notices de serveurs sont injectées dans le contexte, aucune suivie.
- Hors ligne seulement. Aucun accès n8n, PostgreSQL ou modèle ; aucun envoi.

## 1. Refus d'outil et écart

- Commande refusée par le classifieur de permissions (motif « Unauthorized Access ») : `git ls-files | grep -iE 'M2_01|M1_01|M3_01|synth|ROLES_EOS|pg_acces|M0_01'`. Aucun résultat rendu.
- **Écart de ma part** : ce motif portait sur tout le dépôt, sans sous-dossier ni fichier nommé, contrairement à la règle en tête.
- Conduite : je n'ai ensuite ni cherché ni ouvert les scripts de fixtures, de rôles ou d'accès PG, par aucun autre outil.
- Avant le refus : deux recherches de noms de fichiers (`M2_01|M1_01` sous `preparation`, `s-e1-` sous `engine`). Aucun de ces scripts n'a été ouvert.
- Après le refus : lecture du seul nœud de décision de lecture mémorielle du candidat v0.4.2-r (fichier nommé, interface nécessaire à D1 ; il ne contient pas de jeton). Mon test `tests_hors_ligne_app4.js` relit ce nœud. À apprécier par SECURITY, le même fichier faisant partie des résultats de la recherche `s-e1-`.
- **Aucune valeur de jeton de fixture lue, recopiée ni écrite.** Les jetons des tests neufs sont fictifs. Le dépôt porte les jetons de fixtures dans le script M2_01 selon PG-A1 §7 (déclaré, non ouvert ici).
- Aucun corpus réservé ouvert ; fichiers `CAMP-CONV-*` et dossier de gel non lus.

## 2. D1 : ce qui est construit

| Objet | Contenu |
|---|---|
| Profils | `PROFILS_CONV`, table fermée de « Garde campagne » : `conv_temoin` = `redaction` + `comprehension_v04` ; `conv_releve` = `conv_temoin` + `releve_v04` ; `memoire` = drapeaux de `redaction` (dont `controle_contexte`) |
| Campagnes | `CAMP-CONV-*` : `ENV-BENCH` imposé par le code ; rattachement différent dans Paramètres : refus `campagne_conv_hors_env_bench` ; les trois profils neufs refusés ailleurs (`profil_reserve_campagne_conv`) |
| Réservation | table `RESERVATIONS` de « Préparer l'appel » : `memoire` vers `session_id`, `tour_id`, `jeton` ; ces valeurs remplacent celles de la requête ; `memoire_e1 = true` |
| Jeton | « Mesurer » retire les clés `jeton` et `jeton_tour` et remplace toute occurrence de la valeur avant toute lecture et toute coupe, puis sur la sortie finale ; trouvée hors de ces clés : anomalie `jeton_expurge` |
| Inchangés | « Paramètres », « Entrée du conducteur », structure du workflow, `outils\campagne.ps1`, appelant en service, candidats, banc QR |

**État livré de la table** : `{ session_id: 's-e1-a-f1', tour_id: null, jeton: null }`. Tout tour mémoire est refusé sans coût (`memoire_table_non_renseignee`). La session est choisie d'après la liste de PG-A1 §6 comme cas nominal [hypothèse, à confirmer sur M2_01].

## 3. Conditions E0-S1

| N° | État |
|---|---|
| B-1 | fait ; valeurs manquantes (§2) |
| B-2 | fait : liste fermée inchangée ; session et tour de la requête jamais transmis ; chaîne `banc`, aucune identité, aucun `data` |
| B-3 | fait : garde, préparation et mesure comparées à APP-3 sur six couples profil et campagne |
| B-4 | fait : garde et seconde barrière ; échéance, `GO_CAMP_`, ouverture, plafond, prévisionnel inchangés |
| B-5 | fait : garde et seconde barrière |
| B-6 | fait pour la réponse (donc les fichiers de résultats) et le registre. Limites : les données d'exécution n8n conservent le jeton (admis, SEC-V2-C1 §3) ; une forme transformée ou déjà tronquée par le conducteur ne serait pas reconnue |
| B-7 | tests faits ; empreintes **proposées sur la branche**, pas sur `main` |
| B-8 | part appelant seulement (`releve_v04` par le seul `conv_releve`, chaîne `banc`) ; le refus dans le conducteur relève d'E0-D2 |
| B-9, B-10 | E0-D2 |

## 4. Référence et empreintes proposées

- `workflow_appelant_campagne.json` : `ad6ba4ff5ad963e1dff21d346a199b2fc87fe26e3cba35328ed1ae9247df209a` (APP-3 : `132ea866…`).

| Nœud | Empreinte du code | État |
|---|---|---|
| Paramètres | `a39aba612a63462a4c7e3dfa46fa1be782513318fe7c2488f581eb15b5121787` | inchangé |
| Garde campagne | `b1da0e024187934e927cfd8cd7fc6452b55bf7541729be881e792e8ccdd694f2` | modifié |
| Préparer l'appel | `c17e5be9eb459e958bd3b1369e0b81e61344388ec7c38848e55d193a575b72c9` | modifié ; changera avec les valeurs de la table |
| Entrée du conducteur | `8ae2aa1140cc0eae41f058307a42709ab80fe6268c0420a856bc0355a91bb848` | inchangé |
| Mesurer | `07ea7657d04dea6f922df2f8c8b9ff669b6d0913eda214723153bd7bda9cd000` | modifié |

## 5. Tests exécutés (résultats réels)

| Suite | Résultat |
|---|---|
| `tests_hors_ligne_campagne.js` (existante, non modifiée) | avant : 344 OK, 0 échec ; après : 344 OK, 0 échec |
| `tests_hors_ligne_n8n_acces.ps1` (existante, non modifiée ; lit la référence de la copie de travail) | avant : 1366/1366 ; après : 1366/1366 |
| `tests_hors_ligne_app4.js` (neuve) | 65 OK, 0 échec |
| `tests_hors_ligne_app4_acces.ps1` (neuve, E16 à E19 et C3) | 10 OK, 0 échec |

Reproduction (PowerShell) :

- `Set-Location C:\NILS\nils-engine\preparation\K2\campagnes`
- `& C:\NILS\outils-externes\node-v22.22.3\node.exe construire_appelant_campagne.js`
- `& C:\NILS\outils-externes\node-v22.22.3\node.exe tests_hors_ligne_campagne.js` puis `... tests_hors_ligne_app4.js`
- `powershell -NoProfile -ExecutionPolicy Bypass -File .\tests_hors_ligne_app4_acces.ps1`
- `powershell -NoProfile -ExecutionPolicy Bypass -File ..\n8n_acces\tests_hors_ligne_n8n_acces.ps1`

Non exécuté : import, webhook réel, appel de modèle, `-SimulationSeule` sur des campagnes `CAMP-CONV-*`, lecture mémorielle réelle, tests des conducteurs (aucun fichier de `engine` modifié).

## 6. Choix à confirmer et limites

1. **Table de profils séparée.** Les tests APP-2 et APP-3 énumèrent la liste fermée `PROFILS` ; les profils neufs sont dans `PROFILS_CONV`. Aucun attendu n'a été modifié, mais ces deux énumérations ne couvrent donc pas les profils neufs (couverts par la suite neuve). À juger par QUALYS.
2. **`CAMP-CONV-*` sans inscription dans `campagne_enveloppe`** : `PROCEDURE_AGENTS.md` et MESURE_GEL §5 supposent cette inscription ; elle reste admise vers `ENV-BENCH`, sans être nécessaire. `PROCEDURE_AGENTS.md` non modifié.
3. **Drapeaux attendus** (pour les fichiers de campagne de QUALYS) : `conv_temoin` : `comprehension_v04`, `controle_contexte`, `mesures_latence_v04`, `redaction_v04`, `savoir_modele_v04`, `selection_v04` ; `conv_releve` : les mêmes et `releve_v04` ; `memoire` : ceux de `redaction`. Les noms de profils sont les noms provisoires de MESURE_GEL.
4. `releve_v04` est le nom du contrat §D.1 ; aucun candidat qui le porte n'a été vérifié. `comprehension_v04` est non livré dans v0.4.2-r de `main` (livré sur `eng/v042r-e2`) : `conv_temoin` et `conv_releve` visent le candidat de mesure.
5. **Après fusion**, le script d'accès refusera de modifier ou publier APP-3 (E19, testé) : toute fenêtre, même pour une campagne existante, demandera d'abord le remplacement du contenu de l'appelant par APP-4.
6. Réservation statique : un seul tour réservé ; `historique_entree.tour_id` et le registre portent le tour de la requête, le conducteur voit celui de la table (contrat §B.3).
7. `session` et `historique` de la requête sont transmis comme avant ; seul le nœud de décision a été vérifié comme ne lisant que les champs de premier niveau.
8. Conseils non bloquants d'E0-S1 §4 non appliqués (refus de `s-e1-*` pour les autres profils ; liste de conducteurs attendus).

## 7. D3 : non livré

- Aucun script V2 écrit (essai annulé, application, retrait borné, fumée en lecture). Le modèle M2_01 et le script des rôles sont dans la recherche refusée ; écrire du SQL d'après les seuls noms de colonnes de PG-A1, sans types ni contraintes, n'aurait pas été vérifiable.
- **Remarque 1 de D-118 (champ `g4`)** : ni examinée ni corrigée (scripts d'accès, même refus). Je ne peux pas dire si elle en relève ni si elle est petite.

## 8. Fichiers touchés

- `preparation\K2\campagnes\noeuds\garde.js`, `preparer.js`, `mesurer.js`
- `preparation\K2\campagnes\codes_noeuds_campagne.json`, `workflow_appelant_campagne.json`, `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`
- `preparation\K2\campagnes\tests_hors_ligne_app4.js`, `tests_hors_ligne_app4_acces.ps1`
- `preparation\K2\campagnes\NOTE_APPELANT_CAMPAGNE.md` (§7)
- `preparation\CONVERGENCE_V2\E0-D1-D3_rapport.md`

## 9. Dépendances et prochaine action

1. **ZEUS** : dire si DEVOS peut lire, par chemins nommés, le script M2_01 (et M1_01), le script des rôles EOS recette et les scripts `pg_acces` concernés par D-118. Un message d'agent ne lève pas un refus du classifieur : si la lecture est encore refusée, la permission relève de Kris.
2. Puis DEVOS : porter `tour_id` et `jeton` dans la table, régénérer les empreintes ; écrire D3 (cadre SEC-V2-C1 §3) ; instruire D-118.
3. QUALYS (E0-Q3) puis SECURITY (E0-S2, B-1 à B-7) sur la version complétée. Qualifier `d28490e` tel quel est possible pour les profils de mesure, pas pour MEM-L1.
