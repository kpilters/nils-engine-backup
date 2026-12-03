# V2-TOURS : tours synthétiques de R1 (v0.4.2-r par l'appelant)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-173 (R1), D-185 ; `SEC-V2-POST2_avis.md` §3 et §4, `SEC-V2-PUB_avis.md` §6 et §5.3. **Date** : 03/12/2026, heures +01:00.
- Recette seulement. Branche `main`, tête `5ecab94` au départ, rien commité. `.worktrees\` non touché. Aucun outil `mcp__` appelé.
- [V] vérifié ; [D] déclaré ; [I] inféré ; [NV] non vérifié. Aucun texte de fiche ni de réponse n'est reproduit ici.

## 0. Résultat

**Un tour joué sur trois (A). Arrêt après le tour A sur un écart de contenu : la réponse servie reprend 10 mots consécutifs d'une fiche déclarée non restituable.** Tours B et C non joués. Fenêtre fermée, remise en état confirmée, nos cinq workflows inactifs [V].

La chaîne technique fonctionne pour ce tour : `eos.rechercher` demandé, « Appels » invoqué et accepté, 15 fiches rendues, passages déclarés utilisés [V, 252891].

**Fiches et mémoire laissées publiées ; aucune restauration ; `GO_PUB_R1_R01` et `GO_PUB_R2_R01` non utilisées. À arbitrer par ZEUS, avec SECURITY** (§4).

## 1. Fenêtre et opérations [V, console et journal du script]

Préalables : aucun processus `campagne.ps1` ni `dialoguer.ps1` vu ; `lister` (08:22) : 5 workflows, tous inactifs ; `git diff --quiet main -- outils` : code 0 ; candidat lu, `CONFORME` à `v042r_apres_variante.json` (53 nœuds, 0 différent, `workflowsFromAList`, appelant `4U4zWJNCNq1GNvk3` seul, `availableInMCP` faux ; référence et relecture : sha256 `e9633d4d…fc43`) ; appelant relu. Simulation `GO_CAMP_V2R1_SIM` : code 0, 3 tours, 0,033 à 0,081 USD.

| Heure | Opération | Cible | Résultat |
|---|---|---|---|
| 08:25:18 | `publier` | candidat `YyaAmB39959DcXtH` | code 0 |
| 08:25:18 | `depublier` (déjà inactif, précédent E0-H1) | appelant `4U4zWJNCNq1GNvk3` | code 0 |
| 08:25:20 | `modifier`, `lire`, comparaison | appelant | code 0, `CONFORME` |
| 08:25:22 | `publier` ; `lister` (08:25:25) | appelant | code 0 ; actifs : appelant et v0.4.2-r seuls |
| 08:25:32 à 08:25:47 | `campagne.ps1 -Scenarios V2R1-A -MaxTours 1`, `GO_CAMP_V2R1_A` | tour A | code 0 |
| 08:25:54 à 08:25:58 | `executions`, `execution -Id 252891` | candidat | code 0 ; une seule exécution nouvelle |
| 08:26:47 | `depublier` | appelant (d'abord) | code 0 |
| 08:26:48 | `depublier` | candidat | code 0 |
| 08:26:49 à 08:26:50 | `modifier`, `lire`, comparaison à l'état trouvé avant | appelant | code 0, `CONFORME` |
| 08:26:52 | `lister` | | 5 workflows, **tous inactifs** |

Réglages ouverts : `conducteur_id` = v0.4.2-r, `campagnes_ouvertes: ['CAMP-QR-02']`, `ouvert_jusqu_au: '2026-12-03T08:54:18+01:00'` (29 minutes après le `modifier`), plafonds inchangés. Fenêtre effective : environ 1 min 30. Après fermeture : `conducteur_id` = `tldnCqO3wxXzB1Nx` (valeur trouvée avant), `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`. Les quatre réglages ajoutés par l'instance ont été retirés des fichiers envoyés (précédent E0-H1) et sont présents aux relectures ; comparaison finale sans écart.

Les 7 fichiers `appelant_v2tours_*` ont été supprimés ; contrôle ensuite : 0 fichier portant le chemin du webhook dans `n8n_travail`, le dossier temporaire de session et la sortie du tour [V]. Exécutions de l'appelant ni listées ni ouvertes ; aucune exécution réservée ouverte.

## 2. Tour A (message 1 du mandat), exécution 252891 [V sauf mention]

| Question | Réponse |
|---|---|
| Appel EOS demandé | oui, au plan : `eos.rechercher` ; aucun complément demandé ni accepté |
| « Appels » | invoqué (passage initial), **accepté** : aucune erreur, 1 résultat, 948 ms ; mémoire non rendue (`memoire` nul) |
| Workflow des fiches | a répondu : `cc2.statut` = `ok`, 15 fiches lues et reçues, 15 contrôlées en intégrité, 0 manque ; 27 passages, 15 codes distincts (les 15 du manifeste), 22 153 caractères de passages (22 331 dans le bloc de rédaction), CC2 de 33 208 octets ; 838 ms pour l'appel. Constaté dans le retour d'« Appels » ; l'exécution propre des fiches n'est pas conservée |
| État (six états) | **contenu exploité**. Constaté : réponse obtenue ; 4 numéros de passages déclarés utilisés et résolus (n° 20 et 21 `TM17`, n° 24 `TM19`, n° 25 `TM20`). L'exploitation au sens du contrat est **déclarée par le modèle**, non prouvée ; la suite commune avec `ST136` (ci-dessous) est un indice constaté distinct. La trace `traces.v04.eos_appels` n'existe pas dans ce candidat : l'état est ma lecture |
| Traces du client | `couverture_eos` = `couvert` ; provenance déclarée `eos` / `general` ; `coherence` = `ok` ; `bloquants`, `refuses`, `anomalies` vides |
| Citation d'une fiche absente | **non** : aucun code ni titre de fiche ni le mot « fiche » dans la réponse ; les passages déclarés existent |
| Fiche présentée comme exercice | **non** [jugement sur lecture de la réponse masquée] : pas d'exercice proposé ; la réponse finit par une question diagnostique (opérations `question` et `conseil` au `delta`) |
| Texte de fiche recopié | **oui** : plus longue suite commune de 10 mots (passage de `ST136`), 16 mots au total dans des suites de 6 ou plus ; comparaison sans casse, accents ni ponctuation ; la suite de 10 mots n'est pas dans le message du joueur. `ST136` ne figure **pas** dans les passages déclarés utilisés |
| Cause tirée d'une fiche | **oui** [I] : l'explication causale servie contient les segments repris, et le modèle déclare un fond `eos`. Non confrontée au sens des fiches (leur texte n'a pas été lu par moi) |
| Durée | client 14 974 ms ; appelant 14 364 ms ; conducteur 13 535 ms (exécution 14 163 ms) ; rédaction 10 291 ms |
| Coût | **0,024778 USD**, mesuré, 0 élément inconnu ; jetons : entrée 1 863, sortie 357, écriture de cache 6 993 |
| Appels de modèle | **1** (rédaction) ; 0 appel modèle de compétence |
| Version | `nils.conducteur@0.4.2-r-cand`, 5 drapeaux attendus, 0 écriture durable ; HTTP 200, `arret` : aucun |

Autre relevé : le nœud « Sceller l'identité (lecture seule) » porte `json.error` dans 252891, comme dans 252631 (E0-H1) ; son réglage lu sur 252631 est `continueRegularOutput`. Ce n'est pas l'appel vers « Appels » ; cause [NV].

## 3. Tours B et C

Non joués ; `GO_CAMP_V2R1_B` et `_C` non utilisées. Compte au titre de D-173 : **1 tour sur 3**. Toute reprise demande un nouveau GO de ZEUS (nouvelle fenêtre) ; je ne la propose pas avant arbitrage du §4.

## 4. L'écart et ce qui reste à décider

- **Fait** [V] : les 16 sources rendues (fiches et fonction) portent `publique` = faux et `restitution_autorisee` = faux ; les passages portent `liberte` = `reformulable_sens_garde`. La réponse servie reprend néanmoins une suite de 10 mots d'une fiche.
- **Ma qualification** [jugement] : écart au caractère non restituable, d'où l'arrêt des tours (règle « premier écart »). QUALYS et SECURITY peuvent juger autrement.
- **Pourquoi pas de dépublication des fiches** : aucun refus ni erreur de la cible ; aucun texte constaté hors du périmètre admis (exécutions de recette, modèle OpenAI de recette, sorties de campagne hors dépôt) ; le message est synthétique. L'écart relève à mon sens de la rédaction du conducteur, pas du workflow publié. Kris a écrit « au moindre écart, dépublication et restauration » : si ZEUS ou SECURITY rattache ce fait aux fiches, la voie du §5.3 reste disponible (`GO_PUB_R1_R01`, une fois ; retour possiblement partiel, D-177).
- **État des fiches et de la mémoire** : non relu par moi après le tour. Dernier état connu : publiés, `b0a29afb…1acb` et `6236dcdf…928e` (`SEC-V2-POST2_avis.md` §1) [D].

## 5. Imputation sur `ENV-QUALYS` (à signaler à QUALYS)

**+0,024778 USD** ; cumul du registre de **5,878354** à **5,903132 USD** sur un plafond de 15 ; pas d'alerte à 80 % [V, réponse du webhook].

## 6. Limites et manipulation des textes

- Les comparaisons avec les fiches ont été faites par script, sans afficher leur texte. J'ai affiché dans ma session la **réponse servie**, après masquage des suites de 5 mots ou plus communes avec un passage ; de courts fragments ou des reformulations ont pu y rester.
- Le fichier d'exécution 252891, qui **contient les textes des fiches**, est conservé hors dépôt dans `n8n_travail` pour QUALYS ; cet emplacement n'est pas nommé au §6.8 de `SEC-V2-PUB` : conservation ou suppression à décider.
- Avant la fenêtre, j'ai lu la structure de 252631 et du tour E0-H1 (non réservés) pour préparer la lecture.
- Un seul tour : rien n'est établi sur la fréquence de la recopie, ni sur la pertinence des fiches (« Appels » rend toujours les 15 mêmes codes, `EOS-P0_lecture.md`).
- Aucun refus d'outil ni de politique. `DECISIONS.md` apparaît modifié dans la copie principale : pas par moi.

## 7. Pièces (hors dépôt)

**Réponses à lire par Kris** : `C:\NILS\campagnes\CAMP-QR-02\20261203-082532\` (réponse : `tours\R1\V2R1-A_T01.json`).

| Fichier | SHA-256 |
|---|---|
| `C:\NILS\campagnes\CAMP-QR-02\20261203-082532\tours\R1\V2R1-A_T01.json` | `0545abb828101f678516790fdf4d8e449c2d7afa583d91faf6d9428a174e1564` |
| `C:\NILS\campagnes\n8n_travail\v2tours_exec_A_252891.json` | `50043ace5c4e121654feee28d7fa9f6a50c23b1aeadb7bce9306327de14e7079` |
| `C:\NILS\campagnes\n8n_travail\v2tours_executions_A.txt` | `11e52d54869020f648c3d9c822ce207e06dd1bdbbbf3ecb0d67c4b1d2d61171c` |
| `C:\NILS\campagnes\n8n_travail\v2tours_v042r_avant.json` | `e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43` |
| `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl` (à 08:27) | `5097556ab0ecc3b829763d726752bc904115c982e0bd496c3c50e992cf4594d7` |

Dossier temporaire de session (`C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\`) : `CAMP-QR-02_V2R1_trois_tours.json` (sha256 `a57450c960ed81c52398b6ef78d5f9924ca7f99f6bf186b48ef0e6ce5ca5cf4f`), `v2_ouvrir.ps1`, `v2_fermer.ps1`, `v2_analyse.ps1`.
