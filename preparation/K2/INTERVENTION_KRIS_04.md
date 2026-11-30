# Intervention n° 4 de Kris : fiche pas à pas (deux séances)

> **Seules les étapes 1 à 3 restent valables. Les étapes 4 et 5 et la séance 2 sont obsolètes (K2-2). La suite est dans INTERVENTION_KRIS_05.**

- **Mission** : K2-FICHE. **Auteur** : ATHÉNA. **Date** : 30/11/2026. **Version** : 1. **Statut** : prête pour la séance 1. La séance 2 contient des points **[À PRÉCISER]** (§7).
- **Sources** : `PAQUET_K2.md` §3 ; `ALP-C4/SEC-NE-17_prealables_C5_C6.md` (RB-17.1 à 17.11, RN-17.1 à 17.5) ; `ENG-04/requetes_structure_lecture_seule.sql` et `ECARTS_RECETTE_PRODUCTION_v1.md` ; `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/P2A_28-11/` (dossier, `appelant_p2a_sdk.js`, `EMPREINTES_CODE_PAR_NOEUD.txt`) ; `engine/conducteur/V04_28-11/` ; `DECISIONS.md` D-071 et D-074.
- **Exécutant** : Kris seul, hors de Claude. Aucun agent ne se connecte à n8n, à Supabase ni à OpenAI.

## 0. Règles valables à chaque étape

1. **En cas d'écart, ne rien corriger : arrêter l'étape et transmettre à ZEUS** le numéro de l'étape, le résultat attendu et le résultat obtenu, sans secret. Une étape en écart bloque toutes les étapes qui en dépendent (§6). Les étapes indépendantes peuvent continuer.
2. **Ne jamais noter ni transmettre** : mot de passe, clé, jeton, chaîne de connexion, hôte ou référence de projet Supabase, texte d'un message ou d'une réponse du conducteur.
3. **Ne rien enregistrer** dans le gel `crSYXfMwpLb9zhEN`, sauf aux étapes 5.3 et 5.8. Ne lancer aucune exécution, sauf à l'étape 5.6 (et 6.6 en séance 2).
4. **Dossiers de dépôt** : `C:\NILS\restreint\ENG-04\` pour les CSV, `C:\NILS\restreint\K2\` pour tout le reste. Jamais sur G:, jamais dans le dépôt Git.
5. **Libellés n8n** : les noms de boutons varient selon la version (par exemple « Download » ou « Télécharger », « Execute workflow » ou « Test workflow »). La fiche décrit le geste, pas le libellé exact.

---

## SÉANCE 1

### Étape 1 : tarif `gpt-6.2-sol` (EOS Recette, RB-17.3)

- **Geste.** Ouvrir l'éditeur SQL Supabase du projet **EOS Recette**. Exécuter la requête ci-dessous, qui ne fait que lire et n'affiche aucun tarif :

```sql
select count(*) as lignes_gpt_6_2_sol,
       coalesce((select (entree > 0 and sortie > 0 and cache_lecture >= 0 and cache_ecriture > 0)
                 from supervision.ia_tarifs where motif = 'gpt-6.2-sol'
                 order by depuis desc nulls last limit 1), false) as ligne_lisible_par_p2a
from supervision.ia_tarifs where motif = 'gpt-6.2-sol';
```

- **Attendu.** `lignes_gpt_6_2_sol` ≥ 1 et `ligne_lisible_par_p2a` = `true`. La seconde colonne reprend le contrôle du nœud « Plan des 87 tours » de l'appelant.
- **Écart.** Une valeur 0, `false` ou une erreur (colonne absente ou de type texte) : ne rien modifier et transmettre. L'étape 5 est alors bloquée, faute de quoi P2-a s'arrêterait sur `P2A_TARIF`.

### Étape 2 : requêtes de structure ×4 et noms des rôles (ENG-04, D-074 O-1 à O-4)

- **Geste, pour chaque projet** (EOS Recette, EOS Production, FanZone Recette, FanZone Production) :
  1. Dans l'éditeur SQL Supabase du projet, coller **tout** `C:\NILS\nils-engine\preparation\ENG-04\requetes_structure_lecture_seule.sql`, sans aucune modification, puis exécuter.
  2. Exporter le résultat en CSV, en-tête compris, sous :
     - `C:\NILS\restreint\ENG-04\EOS_RECETTE.csv` ;
     - `C:\NILS\restreint\ENG-04\EOS_PRODUCTION.csv` ;
     - `C:\NILS\restreint\ENG-04\FANZONE_RECETTE.csv` ;
     - `C:\NILS\restreint\ENG-04\FANZONE_PRODUCTION.csv`.
- **Attendu, pour chaque CSV** :
  - le nombre de lignes, hors en-tête, est égal à `n_lignes_total` ;
  - `00_contexte / format_extraction` = `ENG04-SQL-v1` ;
  - `marqueur_recette_present` = `true` pour les deux recettes et `false` pour les deux productions ;
  - `lecture_seule_transaction` = `off`. Cette valeur est normale avec l'éditeur SQL.
- **Rôles (O-4).** Dans n8n de recette, menu des credentials, ouvrir sans rien modifier :
  - « NILS EOS Recette - n8n » (`RnVmtAcnLn3TDf0f`) ;
  - « NILS FanZone Recette - n8n » (`eOLfM3kwqqTQl6TG`).
  Pour chacun, noter **seulement** le nom d'utilisateur (le rôle de connexion) et le projet visé, sous forme d'étiquette (EOS Recette, FanZone Recette, autre). Ne noter ni le mot de passe ni l'hôte. Fermer sans enregistrer.
- **Écart.** Si l'export est tronqué, si le marqueur est inattendu ou si un credential vise un projet de production : ne pas déposer le fichier concerné, transmettre. Un credential qui vise la production bloque aussi les étapes 4 à 6 (RN-17.1).

### Étape 3 : EC-11, bases lues par `data` et `debrief`

- **Geste.** Dans n8n de recette, ouvrir sans rien exécuter ni enregistrer :
  - l'enveloppe `data` : `1SHVmSS8rM9r1AfZ` ;
  - l'enveloppe `debrief` : `BaAmCopTnRFMWLun`.

  Pour chaque nœud qui porte un credential (Postgres, Supabase, HTTP avec authentification), noter :
  - le nom du nœud ;
  - le type et le **nom** du credential ;
  - la base visée, sous forme d'étiquette (EOS ou FanZone, recette ou production, ou « inconnue »).

  Pour trouver la base, ouvrir la fiche du credential sans la modifier et rapprocher soi-même l'hôte de ses projets Supabase. Ne noter que l'étiquette.

  Noter aussi les identifiants des sous-workflows appelés (nœuds « Execute Workflow »), sans les ouvrir.
- **Attendu.** Un tableau : enveloppe | nœud | credential (nom, type) | base visée. Aucun secret, aucun hôte.
- **Écart.** Si une base visée est en production : ne rien modifier et transmettre en priorité. Ce cas ne bloque ni C5, ni P2-a, ni V-0, mais il bloque tout test avec identité (D-074).

### Étape 4 : C5, import du candidat (RB-17.7 à 17.11)

1. **Préalables écrits (RB-17.7, RN-17.1, RN-17.5).** Écrire dans le récapitulatif :
   - le nom de l'instance n8n de recette ;
   - « les 4 credentials “Recette” désignent des ressources de recette » ;
   - « aucun agent n'a accès au MCP de cette instance ».
2. **Empreinte (RB-17.8).** Dans PowerShell, exécuter :

   `(Get-FileHash -Algorithm SHA256 "C:\NILS\nils-engine\engine\conducteur\V04_28-11\candidat\workflow_conducteur_v0_4_0_cand.json").Hash.ToLower()`

   **Attendu** : `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b`. En cas d'écart, **ne pas importer**. La copie de travail est partagée avec une branche de DEVOS : transmettre.
3. **Import dans un NOUVEAU workflow.**
   - Dans n8n de recette, créer un workflow vide.
   - Menu du workflow, « Import from file », choisir le fichier vérifié à l'étape 4.2.
   - Enregistrer.
   - **Jamais** importer dans le gel `crSYXfMwpLb9zhEN` ni dans un autre workflow existant.
4. **État (RB-17.9).** Vérifier sans rien changer :
   - le workflow est **inactif** ;
   - dans ses réglages, les appelants admis sont « liste de workflows » et la liste est **vide** ;
   - il compte 50 nœuds ;
   - son nom est `NILS — Conducteur v0.4.0-cand (RECETTE, inactif)`.

   Ne lancer **aucune** exécution, n'ajouter aucun déclencheur, ne rien modifier.
   - **Écart possible [I].** Il n'est pas établi que l'import par fichier reprenne le nom et les réglages du fichier. Un nom ou un réglage différent ne se corrige pas : il se transmet. Le workflow reste alors inactif et personne ne l'appelle.
5. **Identifiant.** Noter l'identifiant n8n du nouveau workflow : c'est la partie de l'adresse après `/workflow/`.
6. **Ré-export (RB-17.10).** Menu du workflow, « Download ». Enregistrer sous `C:\NILS\restreint\K2\export_candidat_recette.json`. Ne pas ouvrir ce fichier avec un agent : les comptages F, V et G+ seront faits par DEVOS ou QUALYS avant toute lecture.
7. **Gel intact (RB-17.8).**
   - Ouvrir le gel `crSYXfMwpLb9zhEN` sans rien modifier.
   - « Download » vers `C:\NILS\restreint\K2\export_gel_apres_C5.json`.
   - Dans PowerShell, exécuter `Select-String -Path "C:\NILS\restreint\K2\export_gel_apres_C5.json" -Pattern '"versionId"'`.
   - **Attendu** : `ea0847e1-14ca-4452-abcf-5ec10609ddb9`.
   - **Écart** : ne rien faire de plus sur le gel et transmettre. L'étape 5 est alors bloquée.

### Étape 5 : P2-a sur le conducteur gelé (RB-17.1 à 17.6)

L'étape 5 suppose que les étapes 1, 4.7 et le GO de Kris sont acquis : **GO-a** (`callerIds`) et **GO-b** (Cloud, plafond ≤ 3 USD), selon K2-3.

1. **Référence du GO.** Choisir une référence conforme au motif `^GO_P2A_[A-Za-z0-9_-]{3,}$`, par exemple `GO_P2A_K2_20261130`. L'écrire, avec le plafond retenu (3 au plus), dans le récapitulatif (RB-17.3).
2. **Recommandé (RN-17.4).** Fixer un plafond de dépense côté OpenAI sur la clé de recette.
3. **Ouvrir `callerIds` du gel (RB-17.1).**
   - Dans le gel, ouvrir les réglages. La liste des workflows appelants passe de `OEwRQPincYgeh6m9` à `OEwRQPincYgeh6m9,CoJJjOVxD2ls1WUz`.
   - **Aucun autre changement.** Enregistrer.
   - « Download » vers `C:\NILS\restreint\K2\export_gel_callerIds_ouvert.json`.
4. **Appelant (RB-17.2).** Ouvrir l'appelant `CoJJjOVxD2ls1WUz`. Vérifier :
   - il est inactif ;
   - il compte 16 nœuds ;
   - son seul déclencheur est manuel ;
   - les tables de données `nils_p2a_registre_banc` (`7WP50lh2hvfuxOkn`) et `nils_p2a_rapports` (`s1ba4ai3F5zZY1Fc`) sont **vides**.

   Dans le nœud « Paramètres (à renseigner au GO) », remplacer seulement la ligne `return [{ json: { go_ref: '', mode: 'arret', plafond_usd: 3 } }];` par `return [{ json: { go_ref: 'GO_P2A_<réf>', mode: 'reel', plafond_usd: <plafond> } }];`.
   - Aucun autre champ n'est admis : la garde le refuserait.
   - Enregistrer, sans exécuter.
   - « Download » vers `C:\NILS\restreint\K2\export_appelant_p2a_avant.json`.
5. **POINT D'ARRÊT.** RB-17.1 et RB-17.2 sont bloquants **avant** le lancement, et leur vérification est faite hors ligne par les agents. Envoyer à ZEUS :
   - « exports 5.3 et 5.4 déposés » ;
   - le résultat de l'étape 1.

   Attendre le **feu de ZEUS** avant l'étape 5.6. En attendant, ne rien modifier. Si la séance doit s'interrompre ici, le gel reste ouvert à l'appelant. Ce n'est pas un risque d'exécution : l'appelant est inactif et se déclenche seulement à la main. Mais l'état est à signaler.
6. **Lancement (GO-b).** Dans l'éditeur de l'appelant, lancer le workflow **une seule fois** (bouton d'exécution manuelle), puis attendre la fin.
   - **Attendu** :
     - l'exécution se termine ;
     - le registre contient une ligne `demarre` et une ligne `termine` pour la référence du GO ;
     - `cout_usd` ≤ plafond (≈ 0,93 USD estimé) ;
     - `nils_p2a_rapports` contient une ligne.
   - **Écart** : erreur `P2A_REFUSE`, `P2A_REGISTRE` ou `P2A_TARIF` (aucun appel payant fait), ou arrêt en cours de boucle. **Ne pas relancer** : un nouveau passage demande un nouveau GO. Transmettre la première ligne du message d'erreur, en masquant tout identifiant.
7. **Coût rapproché (RB-17.4).** Dans le tableau de bord OpenAI, relever la dépense de la clé de recette sur la fenêtre de l'exécution. Noter : `cout_usd` du registre, dépense OpenAI, écart.
8. **Refermer `callerIds` du gel (RB-17.5).**
   - Remettre la liste à `OEwRQPincYgeh6m9` exactement.
   - Enregistrer.
   - « Download » vers `C:\NILS\restreint\K2\export_gel_callerIds_referme.json`.
   - La `versionId` change : c'est attendu. Les agents comparent le contenu, hors champs de version.

   **À faire même si l'étape 5.6 a échoué.**
9. **Export du registre et du rapport (RB-17.6).**
   - Exporter les deux tables de données vers `C:\NILS\restreint\K2\p2a_registre.csv` et `C:\NILS\restreint\K2\p2a_rapports.csv`, si l'instance propose un export. Sinon : ne rien copier à la main et le signaler.
   - Ne coller le contenu du rapport dans aucun message : les agents font le comptage F, V et G+ avant toute lecture.
10. **Ne pas purger encore** l'historique d'exécution de l'appelant. La purge suit la consignation par ZEUS (RN-17.2).

### Récapitulatif de la séance 1 (à envoyer à ZEUS, sans contenu de conversation)

- **Étape 1** : `lignes_gpt_6_2_sol`, `ligne_lisible_par_p2a`.
- **Étape 2** :
  - les 4 CSV déposés (oui ou non) ;
  - pour chacun : `n_lignes_total`, et égalité au nombre de lignes du fichier (oui ou non) ;
  - les deux rôles de connexion et leurs étiquettes de base.
- **Étape 3** : le tableau EC-11.
- **Étape 4** :
  - nom de l'instance ;
  - les 2 confirmations de l'étape 4.1 ;
  - empreinte vérifiée (oui ou non) ;
  - identifiant n8n du candidat importé et sa `versionId` (lue dans l'export) ;
  - état inactif, appelants « liste vide », 50 nœuds (oui ou non) ;
  - `versionId` du gel avant P2-a.
- **Étape 5** :
  - référence du GO et plafond ;
  - lancement unique (oui ou non) ;
  - `cout_usd`, `arret`, horodatages `demarre` et `termine` (lus dans le registre) ;
  - dépense OpenAI rapprochée ;
  - `callerIds` refermé (oui ou non) ;
  - les 6 fichiers déposés dans `C:\NILS\restreint\K2\`.
- **Écarts** : numéro d'étape, attendu, obtenu.

---

## SÉANCE 2 (après le feu de ZEUS)

**Préalables** :
- l'export C5 est vérifié hors ligne par DEVOS et QUALYS (`verifier_import.js` = `identique: true`, et RB-17.11 complet) ;
- RB-17.4 à 17.6 sont consignés ;
- Kris a donné le GO K2-4 (`callerIds` du candidat et Cloud, plafond ≤ 3 USD) ;
- ZEUS a levé les points **[À PRÉCISER]** du §7.

### Étape 6 : V-0 en ligne sur le candidat

1. **Relevé C-6.** Réexécuter le fichier SQL de l'étape 2 sur **EOS Recette** seulement. Enregistrer sous `C:\NILS\restreint\ENG-04\EOS_RECETTE_avant_V0.csv`. Faire les mêmes contrôles qu'à l'étape 2.
2. **Appels (SEC-NE-17 §7).** Le candidat appelle Appels `QsgMYbHgIoSNeYG2`. Ouvrir Appels sans rien modifier et noter si sa liste d'appelants contient l'identifiant du candidat. **[À PRÉCISER]** : la conduite à tenir s'il ne le contient pas (§7, P-2).
3. **Ouvrir `callerIds` du candidat.**
   - Dans les réglages du candidat importé, mettre la liste des appelants à l'identifiant de l'appelant V-0 **[À PRÉCISER]** (§7, P-1).
   - Enregistrer.
   - « Download » vers `C:\NILS\restreint\K2\export_candidat_callerIds_ouvert.json`.
4. **Appelant V-0** : préparation selon la consigne de ZEUS **[À PRÉCISER]** (§7, P-1 et P-3). Une fois l'appelant prêt, « Download » vers `C:\NILS\restreint\K2\export_appelant_v0_avant.json`.
5. **Point d'arrêt.** Comme à l'étape 5.5 : attendre le feu de ZEUS après la vérification hors ligne des exports 6.3 et 6.4.
6. **Lancement unique.** Attendu et écarts comme à l'étape 5.6. Ne pas relancer.
7. **Coût rapproché.** Comme à l'étape 5.7.
8. **Refermer.**
   - Remettre la liste des appelants du candidat à **vide**.
   - Enregistrer.
   - « Download » vers `C:\NILS\restreint\K2\export_candidat_callerIds_referme.json`.

   **À faire même si l'étape 6.6 a échoué.**
9. **Export du registre et du rapport** vers `C:\NILS\restreint\K2\v0_registre.csv` et `C:\NILS\restreint\K2\v0_rapports.csv`, comme à l'étape 5.9.

### Récapitulatif de la séance 2

- `n_lignes_total` d'EOS Recette avant V-0 ;
- liste des appelants d'Appels (contient le candidat : oui ou non) ;
- référence du GO et plafond ;
- lancement unique (oui ou non) ;
- `cout_usd`, `arret`, horodatages (lus dans le registre) ;
- dépense OpenAI rapprochée ;
- `callerIds` du candidat refermé (oui ou non) ;
- fichiers déposés ;
- écarts.

Aucun texte de message ni de réponse.

---

## 6. Dépendances entre étapes

| Étape | Dépend de |
|---|---|
| 1, 2, 3 | rien (indépendantes) |
| 4 | K2-2 ; 4.1 et 4.2 conformes |
| 5 | 1 conforme ; 4.7 conforme ; GO-a et GO-b ; feu de ZEUS en 5.5 |
| 6 | séance 1 consignée ; vérification C5 ; K2-4 ; §7 levé |

## 7. Points que cette fiche ne peut pas préciser (sans invention)

- **P-1. Appelant de V-0 : non défini.** L'appelant P2-a appelle le gel `crSYXfMwpLb9zhEN` par un identifiant écrit en dur : nœud « Conducteur gelé (C5 ombre) », repris dans « Garde P2-a » [V `appelant_p2a_sdk.js` l. 4 et 18]. Le faire pointer vers le candidat demande soit de modifier cet appelant, soit d'en créer une copie. Aucun document ne le prévoit, et SEC-NE-17 ne l'autorise pas. **Décision : ZEUS, avec SECURITY (et CORE si l'appelant est modifié).**
- **P-2. Appelants d'Appels `QsgMYbHgIoSNeYG2`.** Si Appels n'admet pas le candidat, les appels de compétences échouent et la boucle s'arrête (`cout_inconnu` ou erreur). L'ouvrir modifie un autre workflow : il faut un GO distinct (SEC-NE-17 §7). **Ouvert.**
- **P-3. Enveloppe du registre.** Elle vaut 3 USD **cumulés** sur tous les passages du même registre [V « Contrôle registre »]. Si V-0 réutilise ce registre après P2-a, il reste environ 2,07 USD, et non 3. La règle « même plafond » de K2-4 est donc à interpréter. **Ouvert (Kris, sur proposition de ZEUS).**
- **P-4. Remise à neutre du nœud « Paramètres » après P2-a** (`mode: 'arret'`). Aucune source ne la prévoit. La fiche ne la demande pas : la référence utilisée est de toute façon refusée par le registre. **Ouvert.**
- **P-5. Ce que reprend « Import from file »** (nom, `settings`) et **l'export des tables de données n8n** (CSV ou non) dépendent de la version de n8n [I]. Un écart se transmet, il ne se corrige pas.
- **P-6. Séance 1 « en une fois ».** RB-17.1 et RB-17.2 exigent une vérification hors ligne avant le lancement. La séance 1 contient donc un point d'arrêt (étape 5.5), qui attend une réponse rapide de DEVOS ou QUALYS. Cette contradiction avec le paquet K2 §3 est **signalée à ZEUS**.
- **P-7. Noms des CSV.** Le mandat prescrit `<projet>_<env>.csv`, alors que l'en-tête du fichier SQL suggère `ENG04_<PROJET>_<ENV>_<AAAAMMJJ>.csv`. La fiche suit le mandat. Le script de DEVOS (contrôle K-4) doit accepter ces noms.
- **P-8. Libellé de la commande de lancement.** Il n'existe pas de commande en ligne : le lancement se fait par le bouton d'exécution manuelle de l'éditeur, dont le libellé dépend de la version de n8n.
