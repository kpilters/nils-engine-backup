# E0-Q1 et E0-H1 : « Appels » admet-il les versions NILS importées le 02/12 ?

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-148, D-152. **Date** : 03/12/2026, environ 00:40 à 01:00 (+01:00).
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé parmi les fonctions appelables (des notices de serveurs MCP sont dans le contexte ; aucune utilisée).
- Branche `main`, non changée ; rien commité par moi.

## 0. Réponse

| Version importée | « Appels » (`QsgMYbHgIoSNeYG2`) | Preuve |
|---|---|---|
| v0.4.2-r `YyaAmB39959DcXtH` | **refuse** | exécution **252631** (A-P1, 03/12) [V] |
| v0.4.1 `fgMUFyq8iDMgbmjS` | **refuse** | exécutions **251911** et **251949** (campagne publique du 02/12) [V] |
| v0.4.2 `tldnCqO3wxXzB1Nx` | refus attendu [I] ; aucune preuve directe | ses 20 exécutions listées sont réservées, non ouvertes |

- Message rendu, identique les trois fois : `The sub-workflow (QsgMYbHgIoSNeYG2) cannot be called by this workflow` [V].
- **F-2 est tranché défavorablement pour v0.4.2-r et v0.4.1.** C'est le message déjà observé le 02/12 pour un refus `callerPolicy` (OPS-03-04 §0 A.3) ; le réglage d'« Appels » lui-même n'a pas été lu (hors périmètre) [I].
- **EOS n'a rien rendu.** Aucun contenu golfique EOS n'a été obtenu. La première preuve réelle est un refus.
- L'exécution du conducteur reste en `success`, la réponse est servie, et les traces client ne montrent pas le refus (§4).
- Arrêt : « Appels », les listes d'appelants et la politique n'ont pas été touchés ; rien n'a été élargi.

## 1. A-P0 : exécutions existantes (0 USD)

### 1.1 Ce que `executions` permet d'ouvrir [V]

Le script rend les **20 dernières** exécutions par workflow.

| Workflow | 20 dernières (UTC, 02/12) | Nature | Ouvertes |
|---|---|---|---|
| v0.4.1 | 251911 à 251952 (21:30 à 21:33) | fin du lot public v0.4.1 | **les 20** |
| v0.4.2-r (avant A-P1) | 252435 à 252476 (23:08 à 23:10) | créneau de `CAMP-QR-02R`, réservée | aucune |
| v0.4.2 | 252573 à 252615 (23:22 à 23:24) | créneau de `CAMP-QR-01R`, réservée | aucune |
| appelant | 252572 à 252614 | créneau réservé | aucune |

Je n'ai pas deviné de numéros plus anciens : les numéros sont communs à toute l'instance, production comprise.

Sur les 20 exécutions v0.4.1 ouvertes : **18 sans nœud « Appels »**, 1 avec « Appels (initial) » (251911), 1 avec « Appels (complément) » (251949). Les deux appels sont refusés ; aucun appel admis [V]. Les sous-exécutions d'« Appels » citées par ces nœuds (251912, 251950) sont hors périmètre et n'ont pas été ouvertes.

### 1.2 Traces locales des tours publics et des dialogues de Kris (sorties de campagne, hors réserve) [V]

| Série du 02/12 | Tours | `eos.rechercher` au plan | Complément `eos.consulter` accepté | `competences` ou `passages_utilises` non vides |
|---|---|---|---|---|
| `CAMP-QR-01` essai d'un tour (v0.4.2) | 1 | 0 | 0 | 0 |
| `CAMP-QR-01` lot 1 (v0.4.2) | 128 | 4 | 7 | 0 |
| `CAMP-QR-01` lot 2 (v0.4.1) | 128 | 4 | 7 | 0 |
| `CAMP-QR-02` lot 3 (v0.4.2-r) | 128 | 4 | 3 | 0 |
| Dialogue de Kris, contrôle | 1 | 0 | 0 | 0 |
| Dialogue de Kris, 36 tours | 36 | 2 | 0 | 0 |
| **Total** | 422 | **14** | **17** | **0** |

- **31 tours attendaient un appel EOS.** 2 sont prouvés refusés (251911, 251949). Les **29 autres sont indéterminés** : leur exécution n'est pas dans les 20 listées. Leurs traces vides sont compatibles avec un refus [I].
- Les 2 tours de Kris où la recherche était prévue (QUAL-RES-2 §6, F05) sont dans ces 29. Exécutions non ouvertes : **indéterminé**.
- « 0 passage sur les tours publics » (F-1) et F05 ne permettaient donc pas de distinguer « non appelé » de « refusé ».

## 2. A-P1 : un tour réel sur v0.4.2-r

### 2.1 Fenêtre (heures +01:00 du 03/12) [V]

Avant : `lister` : 4 workflows, tous inactifs ; aucun processus `campagne.ps1`. Candidat lu avant `publier` : `CONFORME` à `v042r_apres_variante.json` (53 nœuds, 0 différent, même sha256 `e9633d4d…`, `workflowsFromAList`, seul appelant `4U4zWJNCNq1GNvk3`).

| Heure | Opération | Cible | Résultat |
|---|---|---|---|
| 00:51:45 | `publier` | candidat v0.4.2-r | code 0 |
| 00:51:45-46 | `depublier`, `modifier` (`conducteur_id` v0.4.2-r, `campagnes_ouvertes: ['CAMP-QR-02']`, échéance 01:21:31), `lire` | appelant | code 0 ; relecture `CONFORME` ; corps `a7ce07ff3a87…` |
| 00:51:54 | `publier`, `lister` | appelant | code 0 ; actifs : appelant et v0.4.2-r seuls |
| 00:51:57 à 00:52:06 | `campagne.ps1`, `-MaxTours 1`, `GO_CAMP_E0H1_A` | | code 0 |
| 00:52:13 | `depublier` | appelant (d'abord) | code 0 |
| 00:52:14 | `depublier` | candidat | code 0 |
| 00:52:16 | `modifier` (état antérieur), `lire`, `lister` | appelant | code 0 ; `CONFORME` ; **4 inactifs** ; corps `298248d6d95c…` |

Appelant relu après fermeture : `conducteur_id` = v0.4.2 (valeur trouvée avant la fenêtre, rétablie), `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, plafonds inchangés.

### 2.2 Tour [V]

| Point | Valeur |
|---|---|
| Campagne | fichier temporaire hors dépôt, nom `CAMP-QR-02`, `ENV-QUALYS`, 1 passe `redaction`, 1 tour ; simulation préalable `GO_CAMP_E0H1_SIM` code 0 |
| Fichier | `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\CAMP-QR-02_E0H1_un_tour.json` |
| Sortie | `C:\NILS\campagnes\CAMP-QR-02\20261203-005157` (à distinguer du lot 3 par la référence GO) |
| Résultat | 1 / 1 abouti, HTTP 200, 8942 ms côté client, `arret` : aucun |
| Exécutions | appelant **252630** (non ouverte) ; conducteur **252631** ; sous-exécution « Appels » 252632 (non ouverte) |
| Version et drapeaux | `nils.conducteur@0.4.2-r-cand` ; `controle_contexte`, `selection_v04`, `redaction_v04`, `savoir_modele_v04`, `mesures_latence_v04` ; écritures durables 0 |
| Coût | 0,009431 USD, 1 appel de modèle ; cumul du registre `ENV-QUALYS` **5,878354 USD** (5,868923 + 0,009431) |
| `GO_CAMP_E0H1_A` | **consommée** |

## 3. Grille §A.3 : appels EOS observés

Valeurs : `rendu`, `absent`, `refus`, `non appelé`, `indéterminé`.

| | **252631** (A-P1) | **251911** | **251949** |
|---|---|---|---|
| Version, profil | v0.4.2-r, `redaction` | v0.4.1, `eteint` | v0.4.1, `eteint` |
| Message synthétique | « Donne-moi un exercice pour mes putts. » | « Mes fers partent en slice, pourquoi ? » (tour 2) | « Elle reste dans le sable une fois sur deux. » (tour 2) |
| Nœud | Appels (initial) | Appels (initial) | Appels (complément) |
| Capacité prévue | `eos.consulter`, `sentrainer`, `PUT-00` | `eos.rechercher`, question = le message, thème vide | `eos.consulter`, `sentrainer`, `PJ-11` (demandé par le modèle, accepté) |
| Exécutée | tentée ; EOS non atteint (refus d'appel) | idem | idem |
| Statut | `refus` | `refus` | `refus` |
| Action EOS | `refus` | `refus` | `refus` |
| Question diagnostique, réponses offertes | `refus` | `refus` | `refus` |
| Causes | `refus` | `refus` | `refus` |
| Leviers | `refus` | `refus` | `refus` |
| Exercice (EOS) | `refus` | `refus` | `refus` |
| Règles | `refus` | `refus` | `refus` |
| Prescriptions (EOS) | `refus` | `refus` | `refus` |
| Passage utilisé | `absent` (0) | `absent` (0) | `absent` (0) |
| Contenu EOS présent dans la réponse servie | `absent` | `absent` | `absent` |

**Fond golfique rendu par EOS : aucun.**

Pour mémoire, la réponse servie à 252631 contient un exercice **qui ne vient pas d'EOS** (provenance déclarée : `savoir_modele`, `general`). Début cité tel quel : « Essaie l'échelle de dosage : sur une zone plutôt plate du putting-green, pose trois balles à 3, 5 et 7 mètres d'un trou. » L'opération `conseil` correspondante figure dans le `delta` de session. Ce contenu n'est pas validé ici.

## 4. Constats à transmettre

1. **Refus silencieux côté client** [V, 252631] : `journal_plan` = `eos.consulter`, mais `competences` = `[]`, `bloquants` = `[]`, `refuses` = `[]`, `anomalies` = `[]`, et la trace `provenance` déclare `couverture_eos` = `non_sollicite`, `eos.resultats` = 0, `coherence` = `ok`. L'appel a pourtant été tenté et refusé. `non_sollicite` n'établit pas qu'EOS n'a pas été sollicité (QUAL-RES-2 §5 : 63/63 ; cause sur ces tours [NV]). À traiter par QUALYS (mesure) et DEVOS (trace), sans correction faite ici.
2. **Un complément refusé coûte quand même** [V, 251949] : seconde rédaction, 2 appels de modèle, 16 971 ms côté client, 0,01851 USD.
3. **Mémoire** : d'après F-2, la lecture du carnet passe par le même « Appels » ; elle est probablement refusée aux mêmes candidats [I, aucun appel de lecture tenté].

## 5. Écarts et limites

- **Ordre** : A-P0 avait déjà montré un refus (v0.4.1) avant A-P1. J'ai joué le tour mandaté, seul moyen d'obtenir une preuve directe sur v0.4.2-r, et appliqué l'arrêt à son résultat. Si le point 3 du mandat devait arrêter avant A-P1, c'est un écart de ma part (un tour, 0,009431 USD).
- **Erreur de ma boucle de lecture** : la ligne de total « 20 execution(s). » a été prise pour un numéro ; `execution -Id 20` a rendu HTTP 404, code 1 (erreur technique, journal 23:50:25 UTC). Ce n'est pas un refus de politique ; rien n'a été lu ; fichier d'erreur supprimé ; pas de relance.
- **Fichier de fenêtre** : produit par remplacements de texte sur la sortie de `lire` ; quatre réglages ajoutés par l'instance retirés avant `modifier` (`binaryMode`, `timeSavedMode`, `callerPolicy`, `saveExecutionProgress`). Ils sont présents à la relecture ; `callerPolicy` = `workflowsFromSameOwner`.
- Le contrôle figé du cumul et la ligne figée n'ont pas été rejoués. Avant le tour : 5,868923 + 0,027 = 5,895923 USD, sous 12 et sous le plafond de 15. `git diff` contre `main` sur `outils`, `preparation/K2`, `engine/conducteur/V04_2R` : vide.
- Le processus `dialoguer.ps1` (PID 25504, démarré le 02/12) tourne toujours ; non arrêté. L'appelant est dépublié.
- Aucune exécution réservée ouverte ; aucune sortie locale de campagne réservée lue. Aucun refus d'outil ni de politique du script. Aucun `creer`, `supprimer` ; aucun workflow hors périmètre lu ou modifié.
- Jeton, URL et politique non lus. Aucun secret, URL, hôte, chemin de webhook, adresse ni IP écrit.

## 6. Fichiers hors dépôt (`C:\NILS\campagnes\n8n_travail\`)

- Les **5 fichiers `appelant_e0h1_*`** portaient le chemin du webhook : **supprimés** ; contrôle ensuite : 0 fichier du dossier le contient. Supprimés aussi : la relecture du candidat et 18 exécutions sans appel.
- Conservés pour la lecture par QUALYS :

| Fichier | SHA-256 |
|---|---|
| `e0_exec_252631.json` | `01d5aea8176fd9f1d63ba94e204ad8956962064ba7ebafd369b91724a48eb3c9` |
| `e0_exec_251911.json` | `2396345cec09e28aba737a3bf69ed69eab55d363892a1f5621cfb48a428b615b` |
| `e0_exec_251949.json` | `f9a0564ce3c5911220bf941766736431f0ba988b9227f30e5ac0fa915be2c3f8` |

- Aussi : `e0_executions_*.txt` (6 listes, numéros et dates). Journal du script : `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl`.

## 7. Suite proposée (rien n'est fait)

1. **A-P2, A-P3 (E0-H2) et E0-H4 ne sont pas à lancer** en l'état : chaque appel serait refusé [I].
2. Choix **O-1** : le refus est confirmé. Ne rien toucher ; SECURITY et DEVOS instruisent une voie propre à la recette, puis une seule question à Kris.
3. Après toute levée : rejouer ce tour unique (nouvelle référence `GO_CAMP_`) avant tout lot.
4. La mesure témoin contre relevé (§D) reste jouable sans EOS, mais son critère R-6 (contenu EOS utilisé) ne serait pas mesurable [I] ; arbitrage ZEUS.
