# RAPPORT N8N-ACCES : script d'accès encadré à l'API n8n (contrat SEC-NE-26, E1 à E27)

- **Mission** : N8N-ACCES (relance après arrêt conforme à D-079). **Mandant** : ZEUS, GO 3. **Date** : 30/11/2026. **Responsable** : DEVOS. **Branche** : `eng/n8n-acces` (créée depuis `260d1a9`). Aucune fusion.
- **Statut** : livré par DEVOS ; **non recetté** (DEVOS ne se prononce pas). Bloquant 2 de SEC-NE-26 : contrôle du code par SECURITY avant la création de la clé.
- **Légende** : [V] vérifié par un test hors ligne ; [D] déclaré dans le contrat ; [NV] non vérifié (aucune instance n8n atteinte, aucun réseau).

## Livrables

| Fichier | Rôle |
|---|---|
| `outils/n8n_acces.ps1` | script unique (ligne de commande, codes de sortie) |
| `outils/n8n_acces_commun.ps1` | fonctions (politique, transport, périmètre, contrôles E8 à E20, journal) |
| `outils/N8N_ACCES_LISEZMOI.md` | opérations autorisées, refus, journal, arrêt d'urgence |
| `preparation/K2/n8n_acces/politique_modele.json` | listes blanches à compléter par Kris |
| `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` | 418 tests hors ligne, transport simulé |
| `preparation/K2/n8n_acces/RAPPORT_N8N-ACCES.md` | ce rapport |
| `preparation/K2/n8n_acces/FICHE_KRIS_SEANCE_N8N.md` | séance unique de Kris |
| `preparation/K2/n8n_acces/PROCEDURE_AGENTS.md` | étapes 12 bis, 12 ter, fenêtre de campagne, `campagne.ps1` |

Aucun fichier de `engine/`, `contrats/`, `.claude/`, `qualification/`, `etudes/ATLAS-E02/`, ni de l'outillage de campagne existant n'est modifié. Les fichiers non suivis ou modifiés sans rapport avec cette mission, présents dans la copie de travail à mon arrivée, n'ont pas été touchés et ne sont pas dans les commits.

## Reproduction

`powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1`
Sortie : une ligne par échec, puis le décompte par exigence ; code 0 si tout est vert. Aucune requête réseau (le seul appel réseau du code est `Invoke-WebRequest` dans `Invoke-N8nTransportReel`, jamais appelé en test), aucune clé réelle (clé fictive `CLE-FICTIVE-...`), aucun fichier du dossier restreint (dossier temporaire, supprimé en fin d'essai).

**Résultat obtenu (dernier passage)** : 418 tests, 418 verts, 0 rouge.

## Décompte et localisation par exigence

Fichiers : `C` = `outils/n8n_acces_commun.ps1`, `S` = `outils/n8n_acces.ps1`, `T` = `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1`. Les lignes sont celles du commit livré.

| Exigence | Réalisation (fichier, ligne) | Tests (section de T) | Tests | Verts |
|---|---|---|---|---|
| E1 chemin constant, pas de paramètre de chemin, https | C 21-24, `Resolve-N8nRacine` 165, `Read-N8nCle` 179, `Read-N8nUrlBase` 190 ; S (bloc `param`) | l. 249-301 | 22 | 22 |
| E2 la clé n'apparaît jamais | C `Hide-N8nSecrets` 134, `Hide-N8nMessageTech` 149, `Write-N8nLigne` 158, `Write-N8nJournal` 980 | l. 302-340 | 7 | 7 |
| E3 transport remplaçable, seul en-tête `X-N8N-API-KEY` | C `Invoke-N8nTransportReel` 271, `Send-N8n` 289 | l. 341-373 | 6 | 6 |
| E4 liste fermée, table fixe, identifiants contrôlés | C `TableApi` 44, `Operations` 30, `Send-N8n` 289, `Invoke-N8nAcces` 1020 | l. 374-448 | 41 | 41 |
| E4b tag posé seulement par `creer` | C `Send-N8n` 300, `Invoke-N8nOperation` (creer) | l. 374-448 | 4 | 4 |
| E5 aucune exécution directe | C `TableApi` 44 (aucun appel d'exécution ni de webhook) | l. 374-448 | 7 | 7 |
| E6 `-Agent` obligatoire, verrou | C `Invoke-N8nAcces` 1037, `Lock-N8nAcces` 1002 ; S `param` | l. 449-481 | 7 | 7 |
| E7 réponse inattendue, nettoyage du tag | C `Send-N8n`, `Get-N8nEtat` 349, `Invoke-N8nOperation` (creer) | l. 482-555 | 11 | 11 |
| E8 périmètre sur l'état actuel | C `Test-N8nPerimetre` 332, `Assert-N8nPerimetre` 342, `Get-N8nEtat` 349 | l. 556-643 | 25 | 25 |
| E9 corps restreint, préfixe | C `New-N8nCorps` 800, `Read-N8nFichierWorkflow` 822 | l. 644-693 | 9 | 9 |
| E10 credentials | C `Test-N8nNoeud` 647 (l. 660-670) | l. 694-716 | 9 | 9 |
| E11 types de nœuds | C `TypesAdmis` 35, `Test-N8nNoeud` 647 (l. 650-657) | l. 717-737 | 42 | 42 |
| E12 `executeWorkflow` | C `Test-N8nNoeud` (l. 672-685), `Test-N8nIdConforme` 364 | l. 738-774 | 20 | 20 |
| E13 `httpRequest` | C `Test-N8nNoeud` (l. 687-699) | l. 775-789 | 20 | 20 |
| E14 `dataTable` | C `Test-N8nNoeud` (l. 700-709) | l. 790-801 | 8 | 8 |
| E15 code et expressions | C `FragmentsInterdits` 38, `MotifsInterdits` 39, `Test-N8nTexteInterdit` 620 | l. 802-815 | 24 | 24 |
| E16 webhook | C `Test-N8nNoeud` (l. 710-715), `Test-N8nContenu` 747 (l. 765-771) | l. 816-834 | 16 | 16 |
| E17 réglages | C `Test-N8nContenu` (l. 772-788) | l. 835-862 | 18 | 18 |
| E18 « Paramètres » | C `Read-N8nJs` 387, `Read-N8nParametres` 466, `Test-N8nParametresE18` 532 | l. 863-947 | 43 | 43 |
| E19 garde de l'appelant | C `Read-N8nEmpreintesMain` 565, `ConvertFrom-N8nEmpreintes` 583, `Test-N8nGardeAppelant` 596 | l. 948-1017 | 13 | 13 |
| E20 taille, noms uniques, `pinData` | C `Test-N8nPinData` 739, `Test-N8nContenu` (l. 751-756), `ConvertTo-N8nJsonCorps` 832 | l. 1018-1072 | 10 | 10 |
| E21 journal | C `Write-N8nJournal` 980 | l. 1073-1124 | 8 | 8 |
| E22 expurgation | C `Hide-N8nEntetes` 841, `Hide-N8nEntetesTexte` 860 ; `Invoke-N8nOperation` (execution) | l. 1125-1157 | 6 | 6 |
| E23 codes de sortie, messages courts | C `Stop-N8nRefus` 114, `Stop-N8nTech` 124, `Invoke-N8nAcces` 1020 ; S (`exit`) | l. 1158-1190 | 8 | 8 |
| E24 non-régression E8, cycles complets, candidat réel | C (ensemble) | l. 1191-1279 | 14 | 14 |
| E25 ni `node` ni `python`, ASCII, LF | C, S | l. 1280-1307 | 6 | 6 |
| E26 politique et revue | C `Read-N8nPolitique` 207 (placeholders ignorés, tag obligatoire) | l. 1308-1346 | 6 | 6 |
| E27 `publier` revérifie E16 et E17 | C `Invoke-N8nOperation` (publier : `Test-N8nContenu` sur l'état) | l. 1347-fin | 8 | 8 |
| **Total** | | | **418** | **418** |

Cas nommés par le contrat, tous présents : E2 (401 et 500 simulés, exception de transport) ; E4 (chaque endpoint interdit ; identifiants avec `/`, `..`, `?`, `%`) ; E4b ; E8 (nom conforme sans tag, tag sans nom, tiret ordinaire, espace insécable) ; E9 (corps avec `tags` ou `active`) ; E10 (inconnu, type différent, jeton sur `httpRequest`) ; E11 (un cas par type interdit nommé) ; E13 (`localhost`, IP, hôte du VPS, URL en expression) ; E24 (`modifier`, `publier`, `supprimer` sur un workflow « production » sans tag : aucune requête d'écriture).

Contrôles d'intégration sur les fichiers réels du dépôt : l'appelant `workflow_appelant_campagne.json` (complété comme Kris le ferait) passe E10 à E20 avec les empreintes de la branche ; le cycle `lire` puis `modifier` puis `publier` de l'appelant fonctionne sur le simulateur ; le candidat v0.4.2-r réel passe tout sauf deux points (écarts 1 et 2). La lecture réelle des empreintes sur `main` par `git show` est exercée (une seule commande `git` locale, sans réseau).

## Écarts et points à trancher (pour ZEUS)

1. **E15 refuse le code des candidats eux-mêmes (conflit de contrat).** Le candidat v0.4.2-r (`workflow_conducteur_v0_4_2r_cand.json`) contient `require('crypto')` et `require('./....js')` dans le code de ses nœuds ; le script, fidèle à E15, refuse donc `creer` (et `publier`, qui revérifie le contenu) pour ce candidat et pour v0.4.2 (`workflow_conducteur_v0_4_2_cand.json` : 4 occurrences de `require(`, comptées dans le fichier). SEC-NE-26 §6 dit pourtant que le script permet de créer ces candidats. Test : `E24`, « CONFLIT DE CONTRAT ». Le script **n'a pas été assoupli** (hors périmètre). Option à soumettre à ATHÉNA et SECURITY : une liste `codes_admis_sha256` dans la politique (empreintes des codes de nœuds de candidats déjà qualifiés, exemptés du seul contrôle E15), ce qui laisse à Kris la décision. En attendant, les candidats sont importés et tagués par Kris (c'est ce que prévoit sa séance) et l'agent ne les crée ni ne les publie.
2. **Le candidat tel que livré a `availableInMCP: true`** (fiche 05, étape 8.3 : Kris le repasse à `false`). E17 le refuse tant que ce n'est pas fait. Test E24, ligne « tel que livré ». Aucune action sur le script.
3. **E19 lit les empreintes sur `main`, qui diffère de la branche de travail** : les empreintes de « Garde campagne », « Préparer l'appel » et « Mesurer » ne sont pas les mêmes sur `main` (APP-2 et APP-3 non fusionnés à ce jour, constaté par `git show main:...`). Tant que la fusion n'est pas faite, `modifier` et `publier` de l'appelant récent sont refusés (E19). Comportement voulu par le contrat ; à planifier côté ZEUS avant la séance de Kris.
4. **Clé et URL : deux fichiers.** Le contrat dit « le fichier de Kris » ; le script lit `cle_api.txt` (clé) et `url_base.txt` (URL de base, sans `/api/v1`) dans `C:\NILS\restreint\n8n\`, plus `politique_n8n_acces.json`. Choix de DEVOS, signalé à Kris dans sa fiche.
5. **Choix de réalisation (ajouts mineurs, sans élargir les droits)** : paramètre `-Suffixe` pour `creer` / `modifier` (nom `NILS ENGINE — <suffixe>`, évite un tiret cadratin sur la ligne de commande) ; paramètres `-RacineTest` et `-SimulateurTest`, refusés hors `-ModeTest` ; un credential de nœud doit porter son identifiant (pas de correspondance par le seul nom) ; `supprimer` exige un workflow inactif (E8) ; `execution` n'affiche pas un champ `data` fourni en texte (format non expurgeable) ; `lister` signale « liste tronquée » au-delà de 250 workflows ; entrées de politique `A_COMPLETER...` ignorées, tag non renseigné = tout refusé.
6. **Dossier du journal** : `C:\NILS\journaux\n8n_acces` dans le modèle (hors dépôt, hors dossier restreint). À confirmer par Kris ; le script refuse un dossier dans le dépôt ou le dossier restreint.

## Limites et tests non exécutés

- **Aucun essai contre une instance n8n réelle** (interdit par la mission) : les formes de réponse de l'API publique v1 (`data`, `nextCursor`, `tags` dans la lecture d'un workflow, `workflowId` dans une exécution, `PUT /workflows/{id}/tags`, filtre `tags=nils-engine`, comportement de `PUT` sur un workflow actif) sont [NV], tirées du contrat. Une adaptation peut être nécessaire au premier essai de Kris (étape 6 de sa fiche).
- Le transport réel (`Invoke-N8nTransportReel`) n'est exercé par aucun test (il ouvrirait une connexion) ; il est court et relu à la main.
- E15 est statique et contournable par obfuscation (R2) ; la limite R1 (même compte Windows) reste entière : le script ne protège pas contre un agent qui le modifierait.
- Le CLI est exercé en processus séparé (codes 0, 2, 1) sur simulateur ; la sortie avec accents n'est vérifiée qu'en appel direct (`&`).
- Aucun outil refusé pendant cette relance : toutes les commandes et fichiers ont passé par Write, Edit et l'outil PowerShell ; deux appels de lecture de l'état Git ont été faits, l'un par l'outil Bash (`git status`, sans effet), signalé par transparence.

## Prochaine action proposée

1. SECURITY : contrôle du code (`outils/n8n_acces*.ps1`) et du modèle de politique (bloquant 2).
2. ZEUS : trancher l'écart 1 (E15 et candidats), planifier la fusion APP-2 / APP-3 sur `main` (écart 3).
3. QUALYS : qualification (le décompte ci-dessus est un résultat de développement, pas une recette).
4. Kris : séance unique (`FICHE_KRIS_SEANCE_N8N.md`) après les points 1 et 2.
