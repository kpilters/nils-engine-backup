# V2-KRIS-AB : parties A et B de l'intervention n° 7, challenge du geste manuel (D-160)

- **Auteur** : POSÉIDON. **Mandant** : ZEUS (GO 3). **Branche** : `main`, HEAD `a268cc1` ; rien commité.
- **Notation** : [V] vérifié dans cette mission ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs sont présentes, sans outil appelable ; non suivies).

## 0. Réponse courte

| Partie | Réalisable par moi avec les accès existants et autorisés | Reste pour Kris |
|---|---|---|
| A (capture des droits, deux recettes) | **Non** | Le geste de capture, **ou** une décision qui le remplace (A-1 : la garde vérifie elle-même l'absence d'`USAGE` ; A-3 : différer) |
| B (GJ-0.2, EOS Production) | **Non** | Le geste d'exécution. Aucune simple décision ne produit le relevé sans lui, sauf à toucher à la protection de la production (non recommandé). Une décision peut le différer ou le raccourcir |

Aucune opération sur une base dans cette mission : aucun appel de `pg_acces.ps1`.

## 1. Fait dans cette mission

- [V] `pg_acces.ps1` `50f769fa...f46afd`, `pg_acces_commun.ps1` `a15a2e12...93fe177`, `autorises.json` `c6dfcdec...fe6719` : identiques à ceux du passage du 02/12 (PG-PASSAGE §1). La garde n'a pas changé ; la liste des fichiers est vide.
- [V] Journal `C:\NILS\journaux\pg_acces\pg_acces_journal.jsonl` : 9 lignes, la dernière du 02/12 à 19:24 UTC, `refus G4`. Aucun succès enregistré.
- [V] Empreinte de `capture_droits_recette.sql` : `1caa212b95bbe1b260e890b533f85957937d5ff9d35cbd59ff8056dc3a989b8f`, conforme à la fiche.
- [V] Empreinte de `GJ02_requete_seule_mode_B.sql` : `650326de432f0f1cb9866cc7a298b6331891b29f02cae114527017925a48ef3a`, conforme à la fiche.
- [V] `C:\NILS\captures\pg_droits\` n'existait pas : je l'ai **créé, vide** (hors dépôt). L'étape A-1 de la fiche est faite.
- [V] `C:\NILS\depot_cartes\` existe (étape B-1 sans objet) ; `GJ02_conseil_fiches_agregats.csv` n'y est pas. Il contient un autre fichier, non ouvert.

## 2. Partie A : capture des droits en recette

### 2.1 Ce que je ne peux pas faire, et pourquoi

Je ne peux pas exécuter la capture, ni en entier ni en partie, sur aucune des deux recettes.

- [V code] La garde s'exécute dans la même transaction, **avant** tout contenu, pour `verifier`, `lire`, `executer` et `synthetique`.
- [V journal, D PG-PASSAGE] Elle refuse en G4 les quatre couples cible et rôle : `EXECUTE` sur `net.http_post` et `cron.schedule`, tenu de `PUBLIC`.
- Je n'ai pas relancé : la mission l'exclut pour une opération refusée, et rien n'a changé depuis.
- Même sans la garde, `lire` refuse les mots `END` et `BEGIN` (la requête contient des `CASE ... END`) et `executer` exige une empreinte listée sur `main`. La garde reste de toute façon devant.

### 2.2 Voies existantes cherchées

| Voie | Résultat |
|---|---|
| Relevés ENG-04 des recettes | **Ne contiennent pas l'information** [V requête] : `net` et `cron` sont exclus du détail (`p.sys`), la section 14 (droits de schémas) ne couvre que les schémas détaillés. La section 16 porte les extensions installées, mais la synthèse versée au dépôt ne dit rien de `pg_net` ni `pg_cron` [V recherche] ; les sorties détaillées sont hors de mon périmètre |
| SQL de création des rôles | [V lecture] `ROLES_EOS_RECETTE.sql` n'accorde aucun `USAGE` sur `net` ni `cron` et retire tout droit **direct** (bloc R5b). Il ne dit rien d'un `USAGE` tenu de `PUBLIC` ou d'une appartenance. Il ne remplace pas la capture. `ROLES_FANZONE_RECETTE.sql` non relu |
| PG-PASSAGE | Établit `EXECUTE` via `PUBLIC` et aucun autre sous-contrôle en échec. L'`USAGE` sur `net` et `cron` reste [NV] |
| Credential PostgreSQL de recette dans n8n | Voir A-2 : plausible, **non couverte** par mon mandat, non tentée |

### 2.3 Geste minimal si la capture est maintenue

Sur EOS Recette puis FanZone Recette : ouvrir l'éditeur SQL, lire que le nom contient « Recette », coller `preparation\OPS\capture_droits_recette.sql`, **Run**, exporter en CSV sous `C:\NILS\captures\pg_droits\capture_EOS_RECETTE.csv` puis `capture_FANZONE_RECETTE.csv`. La seconde requête (`cron.job`) seulement si le résultat porte `presente=t`. Le dossier est créé et l'empreinte contrôlée.

La capture seule ne rouvre pas l'accès : il faudra ensuite une décision (A, B ou C), et un second geste si A est retenu.

### 2.4 Alternatives (rien n'est mis en oeuvre)

**A-1. La garde vérifie elle-même l'`USAGE` (option B, sans capture préalable)**

- **Ce qui change** : le sous-contrôle `EXECUTE` de G4 (garde et diagnostic) ne refuse que si la fonction est atteignable. Forme que je propose : refus dès que le rôle, **ou un rôle dont il est membre** (`SET ROLE`), a `USAGE` sur `net` ou `cron`. Le contrôle est refait à chaque appel, alors que la capture est une photographie.
- **Comportement** : sans `USAGE`, l'accès s'ouvre ; avec un `USAGE`, quelle qu'en soit l'origine, la garde refuse toujours et le diagnostic le nomme. La réponse que la capture devait donner pour B (sections 03b à 03d) est obtenue par le contrôle lui-même.
- **Risques** : c'est un assouplissement, un droit `EXECUTE` latent est toléré. L'impossibilité d'appeler sans `USAGE` est la règle PostgreSQL attendue, non prouvée ici [I]. Une fonction `SECURITY DEFINER` ou un déclencheur qui appelle `net.http_post` et que le rôle peut atteindre n'est pas couvert par ce contrôle ; la capture le cherchait (section 05) et l'accès, aujourd'hui fermé, deviendrait ouvert. Parade possible à étudier : refuser aussi ces fonctions quand elles sont appelables (recherche textuelle, incomplète).
- **Ce qu'on perd** : l'évaluation de l'option A (qui dépend du droit, capacité de retrait, tâches planifiées). Une partie du catalogue pourrait ensuite être lue par moi (`lire`, requête réécrite sans les constructions refusées, relue), mais pas avec le point de vue du rôle `postgres` sans adaptation, ni `cron.job`.
- **Effort** [I] : un cycle court : précision d'ATHÉNA, deux endroits du module (DEVOS), tests, QUALYS, SECURITY, fusion, puis mes quatre `verifier`. Aucun geste de Kris après sa décision ; aucun droit accordé en base.
- **Préalables** : décision de Kris (assouplissement, SEC-PG-DIAG §3.4) et révision par SECURITY de sa condition « B seulement si la capture montre aucun `USAGE` » (§3.3). L'issue n'est pas garantie : si un `USAGE` existe, le cycle n'ouvre rien et la question revient.
- **Phrase de décision proposée** : « En recette, j'accepte que la garde tolère le droit d'exécution ouvert à tous sur `net.http_post` et `cron.schedule` tant qu'elle constate elle-même, à chaque appel, que les rôles NILS n'ont aucun accès aux schémas `net` et `cron`, sous avis de SECURITY. »

**A-2. Capture jouée par HÉPHAÏSTOS avec un credential PostgreSQL de recette existant dans n8n**

- La plupart des sections lisent des catalogues visibles de tout rôle [I]. La section 09 serait relative au rôle du credential et non à l'éditeur ; le complément `cron.job` échouerait ou serait partiel.
- **Non couvert à ma connaissance** : ces credentials servent le conducteur et l'appelant ; ma consigne limite mes accès à `pg_acces`. Politique du script n8n pour un tel workflow, droits réels et rétention des résultats dans les exécutions de l'instance partagée : [NV]. Les noms de rôles et de fonctions y seraient conservés (R-3).
- Ce serait un autre chemin vers une base à laquelle la garde ferme l'accès : à ne faire que sur autorisation explicite et avis de SECURITY, jamais comme contournement implicite.
- **Effort** [I] : une requête adaptée, relue, et un workflow temporaire par projet. Remplace le geste par une décision ; ne rouvre pas `pg_acces` à lui seul.

**A-3. Différer (option C)** : décision seule, aucun risque nouveau. Restent fermés : `lire`, `executer`, `synthetique`, N14, relevé FanZone, relevé `kg_*` en EOS Recette (D-f du pilote driving), et tout carnet synthétique qui passerait par moi. Si la priorité 4 de D-158 (mémoire) doit passer par `pg_acces`, différer la retarde ; avant `synthetique` ou `executer`, la correction de la remarque 1 de QUALYS (D-118, S-1) reste due dans tous les cas.

**Avis** : A-1 est la seule voie qui remplace le geste **et** rouvre l'accès. Elle est proportionnée au sens de D-125 si SECURITY l'admet avec le traitement des rôles atteignables ; le veto de SECURITY et la décision de Kris restent entiers.

## 3. Partie B : relevé GJ-0.2, `public.conseil_fiches`, EOS Production

### 3.1 Ce que je ne peux pas faire, et pourquoi

Je ne peux pas exécuter ce relevé.

- Mon mandat exclut toute base de production, en lecture comprise (D-112 ; ma consigne).
- [V notice] `pg_acces` n'accepte que les cibles `EOS` et `FANZONE` de recette ; la garde exige le marqueur de recette ; mes rôles sont déclarés absents de la production [D notice].
- [D `REQUETE_GJ02_v1_1.md`] « Exécutant : Kris seul. Aucun agent ne se connecte à la production » (avis SEC-NE-23, autorisation sous conditions).
- Le connecteur Supabase global et tout autre moyen sont exclus ; aucun n'a été essayé.

### 3.2 L'information existe-t-elle ailleurs ?

**Non, pas pour ce que GJ-0.2 doit établir** (fiches par secteur, statut, préfixe, champs remplis, leviers et références cités).

| Source | Ce qu'elle donne |
|---|---|
| Résultat GJ-0.2 | Absent [V : pas de CSV dans `depot_cartes` ; D `PILOTE_DRIVING_v1.md` §2 : rien dans le dépôt au 02/12] |
| EX-1F, études F5 | Total déclaré : 193 au référentiel, 166 valides [D] ; aucune ventilation du départ |
| ENG-04 (synthèse, écarts v1 et v2) | Structure de la table, présente en production seule [D] ; aucune ligne. La recette n'a pas `conseil_fiches` : elle sert 15 fiches ST et TM par `recette_fiches_lire` [D EC-10, EX-1F] |
| `docs\reference` (graphrag, skills, patrimoine) | Méthode et putting (`PUT-*`) ; recette limitée aux 15 fiches [D]. Recherche par le nom `conseil_fiches` : aucun relevé du départ |
| G: (patrimoine historique) | Non consulté (interdit par la mission) |

### 3.3 Geste minimal

1. Supabase, projet EOS de **production**, SQL Editor, nouvelle requête, sans l'assistant IA.
2. Exécuter seule : `select c.relkind from pg_class c where c.oid = 'public.conseil_fiches'::regclass;` ; continuer si `r` ou `p`.
3. Limite de lignes « sans limite » ; coller `preparation\F5\GJ02_requete_seule_mode_B.sql` sans modification ; **Run** ; exporter en CSV sous `C:\NILS\depot_cartes\GJ02_conseil_fiches_agregats.csv`.
4. Contrôles de l'étape 7 et empreinte de l'étape 8 de la fiche. Dossier existant et empreinte de la requête déjà contrôlés (§1).

### 3.4 Alternatives (rien n'est mis en oeuvre)

| Alternative | Remplace le geste ? | Effet, risque, effort |
|---|---|---|
| **B-1. Différer GJ-0.2** | Oui, par une décision, **sans le relevé** | Aucun risque. La confirmation du départ comme pilote, le squelette et les codes restent bloqués [D `PILOTE_DRIVING_v1.md` §4] ; les travaux D-a à D-e continuent. D-158 ne le place pas dans les priorités énoncées [I] |
| **B-2. Prendre un pilote documenté dans le dépôt (putting)** | Oui pour ce relevé, par une décision produit | Revient sur la préférence de Kris pour le départ (D-106, via PILOTE_DRIVING) ; l'état du graphe putting en recette reste à relever [NV] |
| **B-3. Déléguer les contrôles aux agents** | Non, il le raccourcit | Kris ne fait que les points 1 à 3 ci-dessus ; un agent fait les contrôles par commandes qui ne rendent que des comptes, puis l'empreinte. À autoriser par SECURITY : ces contrôles précèdent la lecture par un agent, et le contrôle C3 (valeurs de `secteur` et `statut`) affiche des valeurs ; risque qu'un agent voie une valeur non conforme avant filtrage. Effort faible [I] |
| **B-4. Donner à un agent une lecture de la production** | Seulement après une mise en place qui demande elle-même un geste en production | Rôle dédié limité à cette table, ou autre accès : amende D-112 et SEC-NE-23, nouveau secret, modification en production. **Non recommandé** pour une requête unique (D-125, point 1 : protection stricte de la production) |

**Conclusion B** : le geste de Kris est le moyen proportionné. S'il ne veut pas le faire maintenant, la seule alternative propre est de différer.

## 4. Non fait et limites

- Aucun appel de `pg_acces.ps1`, aucune connexion à une base ni à un service, aucun SQL exécuté.
- Seule action hors lecture : ce fichier et la création du dossier vide `C:\NILS\captures\pg_droits\`.
- Non relus : `ROLES_FANZONE_RECETTE.sql`, `SEC-NE-23` en entier (recherche ciblée seulement), politique et scripts n8n.
- Aucun refus d'outil.
