# ACCES-C4 : rapport de développement

- **Auteur** : DEVOS. **Mandant** : ZEUS, GO 3, D-112 à D-115. **Date** : 02/12/2026.
- **Branche** : `eng/pg-g4`, depuis `33abd29`. Non fusionnée. **Aucune recette prononcée.**
- **Accès réels** : aucun (ni base, ni instance n8n, ni webhook, ni LLM). Tests hors ligne seulement.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.

## 0. Synthèse

| Point | Résultat | Réserve principale |
|---|---|---|
| (a) garde G4 | corrigée ; PG 406/406 | **le SQL de la garde n'a été exécuté par aucun PostgreSQL** |
| (b) fiches 12 bis | corrigées dans les deux documents ; séquence jouée sur transport simulé | comportement réel de n8n [NV] |
| (c) v0.4.1 recréé | **possible sans changer les scripts ni l'appelant**, avec 2 lignes E15, 1 attendu de test et 1 fichier de campagne, livrés | l'empreinte de `CODES_ADMIS_E15.txt` change : à statuer par SECURITY |

| Commit | Contenu |
|---|---|
| `1226c18` | (a) garde, tests, notice PG |
| `0fd8124` | (c) lignes E15, campagne, tests (dont les tests 12 bis) |
| `1b546d5` | (b) fiches |
| commit suivant | le présent rapport |

## 1. (a) Garde G4, cycle de correction n° 1

### 1.1 Cause [V code, OPS-01P] et correction

`to_regclass('auth.users')` résout un nom qualifié, ce qui exige `USAGE` sur le schéma. Le rôle ne l'a pas (voulu). `has_table_privilege` et `has_any_column_privilege` appelés avec un nom ont le même défaut [I, règle PostgreSQL].

Correction dans `New-PgGarde` : les deux boucles d'objets retrouvent la relation dans le catalogue (`pg_class` joint à `pg_namespace`, comparaison exacte du schéma et du nom) et testent les privilèges par **OID**. Aucun droit accordé, SQL des rôles inchangé, listes et privilèges testés inchangés. Un privilège détenu sans `USAGE` (direct, hérité ou par `PUBLIC`) donne désormais un refus G4.

### 1.2 Revue de toutes les expressions de la garde

| Expression | Même classe d'erreur possible avant | Traitement |
|---|---|---|
| G1 `to_regclass` du marqueur | oui, si `USAGE` manque sur `public` | test d'`USAGE` préalable, refus G1 |
| G1 `SELECT count(*)` du marqueur | « permission denied for table » sans `SELECT` | test préalable par OID, refus G1 |
| G3 deux `to_regclass` | oui, si `USAGE` manque sur `public` ou `supervision` | test préalable sur les deux schémas, refus G3 |
| G4 attributs (`pg_roles`) | non | inchangé |
| G4 appartenances (`to_regrole`, `pg_has_role`) | non (aucun schéma) | inchangé ; voir limite 4 |
| G4 relations sensibles | **oui (défaut avéré)** | catalogue et OID |
| G4 `EXECUTE` (`pg_proc`, OID) | non | inchangé |
| G4 objets de configuration | oui (même forme) | catalogue et OID |
| G4 `CREATE` (`pg_namespace`, OID) | non | inchangé |

Schéma absent : `to_regclass` rend `NULL` (G1 et G3 « présent » refusent, G3 « absent » passe) ; en G4, aucune ligne au catalogue.

En G1 et G3, les cas qui passent sont **les mêmes qu'avant** ; les cas qui levaient une erreur technique (code 1) rendent un refus (code 2). Les deux messages affichés pour G1 et G3 ont été complétés (« illisible », « ne peut pas être vérifiée »).

### 1.3 Tests [V]

- Avant modification : 375/375. Après : **406/406** (31 nouveaux).
- **Preuve sur l'ancien code** : nouveaux tests rejoués dans une copie hors dépôt avec `pg_acces_commun.ps1` de `33abd29` (`62f76d9d…`) : **31 échecs** sur 406, soit 30 des 31 nouveaux et l'attendu modifié. Le nouveau test qui passe sur l'ancien code est un invariant (le SQL des rôles n'accorde aucun `USAGE` technique).
- **Un attendu modifié**, à confirmer par QUALYS : P7 « G4 : privilèges sur les cinq relations sensibles ». L'ancien exigeait le texte `pg_catalog.to_regclass(v_obj) IS NOT NULL`, c'est-à-dire l'expression en défaut ; le nouveau exige `c.relname = pg_catalog.split_part(v_obj, '.', 2)`. Un test nouveau fige en plus le bloc entier.

### 1.4 Ce que le `psql` simulé ne prouve pas

1. Ni la syntaxe PL/pgSQL, ni les types, ni les signatures de fonctions de la nouvelle garde. Une erreur resterait possible à la première connexion (échec en sûreté, code 1).
2. Le « modèle » des tests (`Test-ModeleGarde`) est une lecture textuelle d'une seule règle, écrite par DEVOS. Il reproduit le mode de défaillance d'OPS-01P ; il ne vaut pas PostgreSQL. Les cas « privilège accordé sans `USAGE` » montrent que le texte de la garde ne filtre pas sur `USAGE`, pas que le serveur répond vrai.
3. Les contrôles G4 jamais atteints en réel (relations, `EXECUTE`, objets de configuration, `CREATE`) peuvent refuser à la première connexion pour un privilège réel [NV]. Le message ne dit pas quel sous-contrôle G4 a refusé.
4. Boucle des appartenances : `to_regrole(...) IS NOT NULL AND pg_has_role(...)` compte sur l'ordre d'évaluation, que PostgreSQL ne garantit pas formellement. Ce n'est pas une erreur de droit ; le contrôle a été franchi en réel [I, OPS-01P]. Non modifié.

## 2. (b) Étapes 12 bis

Fichiers : `preparation\K2\n8n_acces\PROCEDURE_AGENTS.md` et `preparation\K2\INTERVENTION_KRIS_05.md`. Ni le JSON de référence, ni les scripts, ni la politique ne sont modifiés.

| Défaut (OPS-01H) | Correction | Preuve hors ligne [V] |
|---|---|---|
| 12 bis.4, nom refusé E9 | écrire le nom en service, à l'identique, dans le fichier de travail | `modifier` accepté (E9, E19, C3) ; nom de référence refusé E9 ; `-Suffixe` accentué refusé E9. Le nom est hors comparaison : C3 compare nœuds et connexions, E19 le code |
| 12 bis.4.1 bis périmé | supprimé (référence déjà `all`, `all`, `true`) | lecture du fichier |
| échéance `null` admise | date valide exigée pour le contrôle | `garde.js` : l'échéance est testée avant la campagne |
| 12 bis.5, commande inadaptée | (a) test (b), `-MaxTours 1`, sans `-SimulationSeule` ; (b) simulation EVAL-01 | (a) : lecture de `garde.js` et `campagne.ps1`, **non exécutée** ; (b) : exécutée, code 0, 3 passes, 12 scénarios jouables, 78 ignorés, 93 tours, 1.023 à 2.511 USD |
| préalable « canal fermé » irréaliste | fermeture par `depublier`, dit irréversible par le script | transport simulé |
| relecture après `modifier` | obligatoire ; trois réglages D-113, `availableInMCP`, `callerPolicy` | si `saveDataSuccessExecution` disparaît : `publier` refusé E17 |
| retour arrière impossible | tableau par moment d'échec ; retour fonctionnel par le v0.4.1 recréé | ancien état : `publier` refusé ; ancien conducteur : `modifier` refusé E12 |

`callerPolicy` : le fichier de référence n'en porte pas, l'appelant en service a `workflowsFromSameOwner`. La valeur après `modifier` est [NV] ; la fiche demande de la relever. C-24.3 / C12-3 reste à statuer par SECURITY (D-115).

## 3. (c) v0.4.1 recréé dans le périmètre : étude statique

**Réponse : oui.** Source : `engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json`, `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` [V], sans écart avec `refs/heads/main` [V `git diff --stat`].

### 3.1 Contrôles (fonctions réelles du script, transport simulé, politique de test conforme au modèle)

| Contrôle | Constat |
|---|---|
| E9 | nom `NILS — …` : `-Suffixe 'Conducteur v0.4.1'` obligatoire |
| E10 | `RnVmtAcnLn3TDf0f`, `eOLfM3kwqqTQl6TG`, `WSQpdzVhUBRiXYDs` (modèle) |
| E11 | 51 nœuds, noms uniques, types admis |
| E12 | deux appels vers `QsgMYbHgIoSNeYG2` (modèle) |
| E13 | deux nœuds HTTP, `api.openai.com` |
| E14, E16, E18, E19 | sans objet (ni table, ni webhook, ni « Paramètres », ni jeton) |
| E15 | 4 nœuds avec `require(` ; 2 déjà admis (mêmes code et nom que les « (base) » de v0.4.2) ; **2 manquaient** |
| E17 | `availableInMCP` forcé à `false`, trois réglages D-113 posés par `creer` |
| E20 | 457 893 octets, pas de `pinData` |
| `CODES_ADMIS_E15` | avec les 2 lignes : `creer` accepté, 4 nœuds au journal ; sans elles : refus E15, aucune écriture |

Les deux codes ajoutés : « Préparer la rédaction » `2e68db89…` et « v0.4 Validation et restitution » `8e8c20fd…`. Leurs `require(` passent par le chargeur interne `const require = __req` sur des modules embarqués (`./…js`), même forme que les nœuds v0.4.2 admis [V lecture des lignes concernées].

Règle A1-b : v0.4.1 est qualifié (QUAL-V041-R2, D-081) et sur `main` (D-082 ; REPRO-MAIN, D-083). L'admission **ne prend effet qu'après fusion sur `main`**.

**Coût exact** : aucun changement de script ni d'appelant ; 5 lignes dans `CODES_ADMIS_E15.txt` (2 admissions, 3 commentaires) ; **un attendu de test modifié** (C5 A1 : 8 lignes deviennent 10, et le candidat v0.4.1 entre dans les fichiers contrôlés) ; une nouvelle empreinte `1e5aac46…` vers `ef4d937b…`, alors que SEC-NE-26f et la fiche 06 citent l'ancienne. Si SECURITY refuse, annuler `0fd8124` (ce qui retire aussi les tests 12 bis) et corriger le pas 1 bis des fiches ; il n'y a alors pas de retour arrière v0.4.1 par le script.

### 3.2 Compatibilité avec l'appelant APP-3

- Profils de la campagne (`demo_selection`, `eteint`) : drapeaux connus de v0.4.1 [V `drapeaux.js`].
- L'appelant envoie toujours `v04.v = 2` : v0.4.1 rend `traces.v04` même drapeaux éteints [V `n_validation.js`].
- `candidat_attendu` = `nils.conducteur@0.4.1-cand`, `drapeaux_version_attendue` = `nils.v04.drapeaux@3` : chaînes présentes dans le candidat [V].
- Depuis la version de l'appelant du 30/11 qui a appelé v0.4.1 (exécution 249167 [D OPS-01H]), « Préparer l'appel » n'ajoute que le contrôle RB-22.4, réservé à `chiffres_v04` [V diff `96a86ba..HEAD`].
- Suite de l'appelant rejouée : **344/344** [V], dont « v0.4.1 reste acceptée » (conducteur simulé).

### 3.3 Campagne livrée

`preparation\K2\campagnes\CAMP-QR-01-V041.json`. La façon la plus petite sans toucher à `campagne_enveloppe` : **garder le nom de campagne `CAMP-QR-01`** dans un second fichier. Diffèrent seulement `description`, `candidat_attendu` et l'ajout de `drapeaux_version_attendue` ; scénarios, passes, profils, enveloppe identiques [V test et diff].

Contrepartie : sorties (`C:\NILS\campagnes\CAMP-QR-01\<horodatage>`) et lignes de registre portent le même nom que la série v0.4.2. Les distinguer par une référence GO propre (`GO_CAMP_QR01V041_…`) et par la version des traces.

Aucune ligne n'est à ajouter à l'appelant. En exploitation, `conducteur_id` est réglé par `lire`, `modifier`, `publier` (procédure, « Rejeu du banc QR sur v0.4.1 »).

### 3.4 Coût (simulation hors ligne, code 0)

| Campagne | Tours | Estimation USD |
|---|---|---|
| `CAMP-QR-01-V041` | 128 (4 passes, 15 scénarios) | 1.408 à 3.456 (plafond du fichier : 5) |
| `CAMP-QR-01` (v0.4.2) | 128 | 1.408 à 3.456 |
| `CAMP-QR-02` (v0.4.2-r) | 128 | 1.408 à 3.456 |
| Comparatif des trois, part publique | 384 | **4.224 à 10.368** |
| avec l'étalonnage M8 (`CAMP-EVAL-01`) | 477 | 5.247 à 12.879 |

L'estimation est un forfait de planification par tour (0,011 à 0,027 USD), non spécifique à une version. `ENV-QUALYS` est plafonnée à 15 USD sur le cumul du registre ; le cumul actuel est [NV]. Les parts réservées ne sont pas comptées (non lues).

### 3.5 Non établi pour (c)

- Acceptation par l'API n8n et par la politique réelle [NV].
- `callerPolicy: workflowsFromAList` avec liste vide sur un workflow créé par API : l'appel peut être refusé [NV] ; arrêt sans élargissement (SEC-NE-21c).
- Égalité de comportement entre le workflow recréé et le v0.4.1 historique de l'instance (non lu) [NV].
- Notation des traces v0.4.1 par l'outil de QUALYS, et champs de latence rendus par v0.4.1 [NV].

## 4. Empreintes SHA-256 (avant à `33abd29`, après sur `1b546d5`, blobs commités)

| Fichier | Avant | Après |
|---|---|---|
| `outils\pg_acces_commun.ps1` | `62f76d9de2149f9ad605e4e746cbdd858759c34fc4c695b36aabd25f7a3dd5ee` | `e4ee32544d461313a6426f199af13a724628b4adc0ee846b9977f0d8725d180e` |
| `preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1` | `1e7702326dbe8f38d21ecef990d46e94ef38ac19f2fbb3bcfb6ac56bda9f6fad` | `0731704d7cae150a64a36f1897085980e8cb202004a5722dde652bbe4f475055` |
| `outils\PG_ACCES_LISEZMOI.md` | `abdd939b0d6b253a9f2abd3b311bd6a9f7f286ca741222cf337bd4d08a694083` | `b7edcee187124b45026586920ef93ffc625603706aad94d69db8d8bbea56a21e` |
| `preparation\K2\n8n_acces\PROCEDURE_AGENTS.md` | `e06861511a9d935615c439b744042acedbe6efc57aff35a6f87be70d187558f7` | `c9fc7aa7afdb1db727e28345efa752ae3a9aba91cdeb230ea491da31245e6e99` |
| `preparation\K2\INTERVENTION_KRIS_05.md` | `66fe3f9f879d6c54d3e64b22d63e248159960909a4173505161062b18dd8b2a5` | `02079c0ca2f091534a5af165097f29bc3de638c422fa881f7fbc73595fad2e31` |
| `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | `ef4d937b524d4a338924e75bb1b5ea6dfa437d0840f144366911964b222c5863` |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` | `33be97174a3487b49be7d79e183c7c76815ae6643c40a7d58c558b16cd55212b` | `a905a766145c3f6a0593c12f49433f13e23eeb5540a72654e927daaf8e86f46d` |
| `preparation\K2\campagnes\CAMP-QR-01-V041.json` | absent | `7ca321ccbfe6e6d100d33ebee9f7ef9c92335ec66fb06ec15cb727f161741949` |

Inchangés [V] : `pg_acces.ps1` `50f769fa…`, `n8n_acces.ps1` `ea5a8b9b…`, `n8n_acces_commun.ps1` `d5b6eff5…`, appelant `132ea866…`.

La fiche 06 (hors mission, non modifiée) cite les anciennes empreintes de `pg_acces_commun.ps1` et de `CODES_ADMIS_E15.txt`.

## 5. Reproduction

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\AGENTS\pg_acces\tests_hors_ligne_pg_acces.ps1      # 406, 0 échec
powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1        # 1362, 0 échec (1350 avant)
# depuis preparation\K2\campagnes :
C:\NILS\outils-externes\node-v22.22.3\node.exe tests_hors_ligne_campagne.js                                        # 344, 0 échec
powershell -File outils\campagne.ps1 -Campagne preparation\K2\campagnes\CAMP-QR-01-V041.json -GoRef GO_CAMP_SIM_C4 -SimulationSeule
```

Les tests 12 bis caractérisent le comportement des scripts inchangés : ils passent aussi sur les anciens scripts. Parmi les tests v0.4.1, l'effet des 2 lignes est démontré par le cas « sans elles : refus E15 ».

## 6. Discipline

- Aucun corpus réservé ouvert, ni les sorties de `CAMP-QR-01R`. Une recherche textuelle sur tout le dépôt, limitée aux fichiers de code, a pu parcourir des scripts sous `qualification\` ; elle n'a renvoyé que deux lignes de tests hors de ce dossier. Des lignes de format de `qualification\banc_qr\noter_qr.mjs` (outil, hors réserve) ont été affichées par une recherche ; rien n'en a été repris dans le développement.
- Le Node épinglé a été utilisé une fois, avec un fichier de tests du dépôt.
- Aucun refus d'outil. `.claude` et `etudes\ATLAS-E02` non commités.

## 7. Suite proposée

1. QUALYS : un passage (garde ; deux attendus modifiés, §1.3 et §3.1 ; fiches ; campagne).
2. SECURITY : diff de la garde ; admission E15 de v0.4.1 et nouvelle empreinte ; avis d'activation OPS-02 ; C-24.3 / C12-3.
3. ZEUS : fusion ; empreintes de la fiche 06.
4. POSÉIDON : les quatre `verifier`, puis N14. HÉPHAÏSTOS : 12 bis (avec le pas 1 bis), puis 12 ter.
