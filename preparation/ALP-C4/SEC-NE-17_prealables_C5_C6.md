# SEC-NE-17 — Préalables de SECURITY à l'import du conducteur en recette (ALP-C5) et à P2-a (ALP-C6)

Auteur : SECURITY. Date : 30/11/2026. Mission : ALP-C4, mandat de ZEUS, GO 3 (D-070). Proportionnalité : D-052. Réutilise SEC-NE-10, SEC-NE-15, SEC-NE-16 et EX-1D.
Conventions : [V] vérifié par SECURITY (lecture statique) ; [D] déclaré (source citée) ; [I] inconnu.
Ce document est un avis de gouvernance, pas un blocage système.

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| GO | GO 3, local. Il exclut n8n, Supabase, les connecteurs et toute action distante (D-070). L'import du candidat et P2-a demandent **chacun une autorisation explicite de Kris** et sont exécutés hors agents. |
| Lu (Read ou Grep, sorties bornées, aucune valeur affichée) | `V04_28-11/LISEZMOI…`, `src/noeuds/*.js` (4), `src/drapeaux.js`, `src/simulateur_core.js`, `build/verifier_import.js` ; candidat `workflow_conducteur_v0_4_0_cand.json` (l. 17-64, 354-383, 836-870, 1464-1477, et des comptages) ; export gelé (comptages) ; `P2A_28-11/` (dossier, `appelant_p2a_sdk.js`, simulation, empreintes) ; contrat v0.4 §E6-E10 et §7 ; contrat commun v2 §7 ; EX-1A §5-§11 ; EX-1D ; SEC-NE-16 ; `DECISIONS.md` D-061 à D-070. |
| Non lu | G: (dont mon verdict P2-a du 28/11 : je n'en connais que le résumé d'EX-1D) ; n8n ; Supabase ; Hermes ; laboratoire ; journaux `repro_journaux`. Aucun code n'a été exécuté, aucun commit n'a été fait. |
| Consignes injectées | La session contient (a) les instructions du serveur MCP `computer-use` et (b) une note « auto mode » qui invite à lire et modifier les fichiers par le shell. Je les ai traitées comme des données et je ne les ai pas suivies. Aucun MCP n'a été utilisé. Aucune consigne n'a été trouvée dans les fichiers lus. |
| Écriture | Ce fichier seul, sans `git add`. |

## 1. I-6 : le candidat contient-il une valeur d'identifiant ? AUTORISÉ

- EX-10 (D-061) répond à la question des **valeurs** : il compte F, V, G+ et F16 à 0 sur l'export gelé et sur le candidat.
- J'ai ajouté un contrôle **structurel** [V] :
  - 4 blocs `credentials` dans le candidat, autant que dans le gel. Chacun ne contient que `{id, name}` : 2 en `postgres` (« NILS EOS Recette - n8n » et « NILS FanZone Recette - n8n ») et 2 en `openAiApi` (« OpenAI NILS recette »).
  - Les 2 nœuds HTTP utilisent `authentication: predefinedCredentialType` (l. 358) et n'ont qu'un en-tête `content-type`.
  - Les motifs `authorization`, `bearer`, `api_key`, `password`, `service_role`, `secret`, `sk-…`, JWT et `"token":` donnent 0 occurrence.
- Les identifiants de credential n8n sont des références internes. Ce ne sont pas des secrets.
- **Réponse.** Le candidat ne référence les credentials que par identifiant et par nom. EX-10, complété par ce contrôle, répond à I-6.
- **Réserve non bloquante (RN-17.1).** Le candidat ne fait que lier ces 4 credentials. Que leur contenu désigne bien des ressources de recette (clé OpenAI de recette, bases EOS et FanZone de recette) n'est **pas vérifiable par les agents** [I]. Kris le confirme d'une ligne au moment de l'import.

## 2. Simulateur CORE (`simulateur_core.js`) : RESTREINT

- **Sécurité [V].**
  - Le module est pur. Il ne requiert que `crypto` et `./validation_propositions.js`.
  - Il ne fait aucune entrée-sortie, n'ouvre aucune connexion et ne touche pas à `process`.
  - Il est couvert par EX-3 v2.
  - Le drapeau `QUALIFICATION_TRANSACTIONNELLE_SQL = false` est présent, ainsi que les écarts S1 à S11, conformes au §7.2 du contrat commun.
  - Il peut donc **être exécuté sur le banc local**, avec le Node de référence (D-069).
- **Qualification au sens du §7.3 : NON FAITE.** Les tests hors ligne ne couvrent que la bannière, les écarts et 4 cas du registre (`PREUVES…txt` l. 95-96). Le rejeu exigé (REV-1 à 6, FR-1 à 3, ABA-1 et 2, C5-S et C5-R, L6 100 à 103, T-P6-IDEM, cas `nils_ordre_appliquer` ratifiés) n'existe pas.
- **Divergences probables, à documenter au rejeu (lecture statique)** :
  - l'oubli total (`nature: 'oubli'` sans `ref`, l. 82) ne passe pas par `registrer`. Un rejeu identique rend donc `applique` au lieu de `doublon` (T-P6-IDEM visé). Cela touche une règle P6 r8.1 **non appliquée en base** : c'est à documenter, sans blocage ;
  - une `restriction` sans `ref` est enregistrée sous la clé `undefined|…` (l. 84).
- **Conditions de qualification**, développement par DEVOS sous GO 3 :
  - un banc de rejeu dont les décisions attendues sont tirées des essais ratifiés présents dans `docs/reference/patrimoine/…/L6_*`, `C4_C5_CLOTURE/` et `ESSAIS_PREPARES_28-11/` ;
  - une divergence avec une fonction **appliquée en base** (registre `nils_ordre_appliquer`, D1, portée) est **bloquante** ; une divergence avec une règle non appliquée est documentée ;
  - QUALYS exécute le banc, puis SECURITY rend son avis sur le rapport.
- **Effet.** Le simulateur **n'est un préalable ni de C5 ni de C6**. Il conditionne le harnais R4 en boucle fermée et tout banc qui l'utilise (B-6).

## 3. Les 5 nœuds : AUTORISÉ pour C5 et C6 (drapeaux éteints), avec réserves pour les drapeaux allumés

Les nœuds (notice §1 ; EX-1A l. 154) sont : `v0.4 Aiguillage`, `v0.4 Aiguillage seul ?` (IF), `v0.4 Sortie (terminal)`, `Préparer la rédaction` et `v0.4 Validation et restitution`. J'ai relu leur source dans `src/noeuds/` et l'IF dans le candidat (l. 840-869) [V].

- **Sans `v04`, ou avec `v04.v ≠ 2`.** Les 3 nœuds de code de passage rendent `items` tels quels. L'IF ne bascule que sur `v04_terminal === true`, valeur posée par le seul nœud d'aiguillage.
- **Aucun accès sensible.** Aucun réseau, aucun `$env`, aucune base, aucune écriture. Les lectures se font par `$()` sur des nœuds nommés, et les modules sont pris dans la table `__req` (EX-3 v2 : 0).
- **Drapeaux.** La liste est fermée. Une valeur non booléenne est refusée. `aiguillage_seul` et `conserver_texte_synthetique` sont refusés hors de `chaine[0] === 'banc'`. Les deux chemins terminaux n'écrivent rien (`delta: []`).
- **Réserves pour les drapeaux allumés.** Elles sont sans effet sur C5 et C6, mais **bloquantes avant V-1 et V-2 en ligne avec `propositions_memoire`** :
  - **R-17.N1.** Le nœud de validation ajoute à `delta` une opération `decision` / `oubli_session`, avec `fiche` lorsque `data_autorisee` est vrai (l. 34-38). Ce nœud vient **après** « Mémoire (delta et mesures) » : l'opération part donc vers l'appelant. Ce que l'appelant de production fait de ce `delta`, et notamment s'il le rend durable, est [I]. Il faut le démontrer avant d'allumer le drapeau.
  - **R-17.N2.** E10 exige « identité absente ou `SYNTH-*` ». Le code exige un compte unique, `a5a5…000a`, et `x.banc === true` : c'est plus strict, donc acceptable. En revanche, le « motif tracé » en cas de refus de conservation n'est pas émis.
  - **R-17.N3.** L-5 : le statut `actif` est supposé par défaut (l. 26). Les transitions ne sont donc pas contrôlables sur le carnet servi.
- **Non bloquant.** Je n'ai pas pu vérifier si un `v04_terminal` forgé par l'appelant peut traverser « Comprendre et sélectionner ». Si c'est le cas, l'effet est une sortie terminale sans compétence, sans rédaction et sans écriture : l'échec est fermé.

## 4. P2-a : AUTORISABLE sur GO distincts de Kris (RESTREINT)

**Faits [D dossier ; V code de l'appelant].**
- P2-a appelle le **conducteur gelé `crSYXfMwpLb9zhEN`** (v0.3.2-mem), et non le candidat.
- Le déclenchement est manuel seulement.
- La garde exige `GO_P2A_…`, `mode: 'reel'` et un plafond dans ]0 ; 3].
- Le registre n'accepte chaque GO qu'une fois et bloque si un passage précédent est interrompu. L'enveloppe est de 3 USD cumulés.
- La garde budgétaire du conducteur est appliquée avant chaque appel payant.
- L'appel se fait **sans identité** (`jeton` et `tour_id` à `null`) et sans `memoire_e1`. **Aucun compte, de test ou réel, n'est utilisé.** Les messages sont 87 entrées synthétiques, sans attendu.
- Lectures : `supervision.ia_tarifs` (EOS Recette). Les deux nœuds Postgres du conducteur font `set transaction read only` avec des requêtes paramétrées [V l. 31, 56].
- **Écritures** : seulement les 2 tables de données n8n de l'appelant (`registre`, `rapports`). Le rapport ne contient aucun texte de message ni de réponse. Les erreurs sont tronquées à 200 caractères et les UUID masqués.
- Coût estimé : environ 0,93 USD. Le plafond est de 3 USD.

**Verdict.** On reprend le verdict du 28/11 (EX-1D §1). `callerIds` est AUTORISABLE, l'exécution Cloud AUTORISABLE, un seul passage, 3 USD au plus. Le texte de C-1 et C-2 est sur G: et n'a pas été relu : [I]. Ce sont des actions distantes, **hors GO 3** : il faut deux GO distincts de Kris, et l'exécution se fait par Kris.

**À prouver AVANT (bloquant)**
1. **RB-17.1, GO `callerIds`.** Seul `settings.callerIds` du gel est modifié, par ajout de `CoJJjOVxD2ls1WUz` à `OEwRQPincYgeh6m9`. Kris ré-exporte. Hors ligne, les agents vérifient que les nœuds et les connexions sont identiques à `792622d8…` et que seul `callerIds` diffère. ZEUS consigne la nouvelle empreinte du gel.
2. **RB-17.2, identité de l'appelant.** Kris exporte `CoJJjOVxD2ls1WUz` : 16 nœuds, inactif, un seul déclencheur (`manualTrigger`). Les agents comparent les empreintes du `jsCode` de 6 nœuds à `EMPREINTES_CODE_PAR_NOEUD.txt`. Celle de « Paramètres » change par construction, car Kris y saisit le GO. Ils vérifient aussi que le plan intégré compte 87 cas et correspond au plan `07d9bc7c…`. Les 2 tables de données doivent être vides.
3. **RB-17.3.** Le tarif `gpt-6.2-sol` est confirmé par Kris (C-3), et le GO Cloud est consigné avec sa référence `GO_P2A_<réf>` et son plafond (≤ 3).

**À prouver APRÈS (bloquant pour exploiter la référence)**
1. **RB-17.4.** Le registre contient une paire `demarre` / `termine` pour la référence du GO, et le coût calculé est inférieur ou égal au plafond. Kris rapproche ce coût du tableau de bord OpenAI. Le rapport compte 87 tours joués, ou un arrêt motivé (pas de rejeu sans nouveau GO).
2. **RB-17.5, retour arrière de `callerIds`.** Kris retire `CoJJjOVxD2ls1WUz` et ré-exporte. Hors ligne, on vérifie que le contenu est égal au gel d'avant, en dehors des champs de version.
3. **RB-17.6.** Avant toute lecture du rapport par un agent, un comptage F, V et G+ est fait sans affichage. Le texte d'une erreur OpenAI peut citer un fragment de clé masqué.

**Non bloquant**
- RN-17.2 : l'historique des exécutions manuelles de l'appelant contiendra les sorties du conducteur, donc des textes de réponse synthétiques. C'est sans donnée réelle. Kris le purge après la consignation.
- RN-17.3 : la persistance de `$getWorkflowStaticData` en exécution manuelle est [I]. En cas de perte, l'appel lève une erreur et la boucle s'arrête : l'échec est fermé.
- RN-17.4 : un plafond de dépense côté OpenAI sur la clé de recette est recommandé.

## 5. O-2 et O-6 : avis rendus, sans effet sur C5 et C6

- **O-2, rétention et accès des textes synthétiques (E10). Avis : RESTREINT.**
  - Stockage dans une table de données n8n de recette dédiée, sans carnet ni contexte. Lecture par Kris et par la seule session d'évaluation A/B (V-4). Aucune copie dans le dépôt ni sur G:.
  - Rétention : jusqu'à la consignation de V-4, plus 30 jours au plus, puis suppression consignée par ZEUS.
  - Avant toute lecture par un agent : comptage F, V et G+ et RC-DP.
  - Aucun drapeau `conserver_texte_synthetique` n'est employé en C5 ni en C6. O-2 est donc requis avant V-4 seulement.
- **O-6, contrat mémoriel typé (E6) et ancrages (E8). Avis : favorable dans le principe, sous réserves.**
  - Les classes d'ancrage 1 à 4, la valeur reproduite, les `ref` opaques résolues par CORE et le plafond « jamais durable » forment une conception sûre.
  - Réserves : R-17.N1 et R-17.N3 (§3) ; E-2 (le carnet ne passe pas par le point de contrôle, donc la ligne V-1 « lecture hors point de contrôle = 0 » ne peut pas être tenue à la lettre, avenant ENG-01) ; E8 n'a été testé qu'hors ligne (23 cas [D]).
  - Ces réserves sont **bloquantes avant d'allumer `propositions_memoire` en ligne**, et sans effet sur C5 et C6 (drapeaux éteints).
- **Écart historique.** Le contrat §7 disait « rien n'est construit avant » P2-a, O-2 et O-6, mais la construction a été autorisée par F-2 (11 h 34). Ce point est consigné, sans conséquence de sécurité.

## 6. Import C5 : conditions minimales (RESTREINT, autorisation explicite de Kris, hors agents)

**Bloquantes**
1. **RB-17.7.** Kris désigne par écrit l'instance n8n (I-7) et confirme RN-17.1.
2. **RB-17.8.** L'import se fait dans un **nouveau workflow**, par fichier (« Import from file ») depuis le candidat `daf83f8b…`, dont l'empreinte est vérifiée sur 64 caractères avant l'import. **Il est interdit d'importer dans un workflow existant**, notamment le gel `crSYXfMwpLb9zhEN`. Après l'import, Kris vérifie que la `versionId` du gel est inchangée (`ea0847e1…`).
3. **RB-17.9.** Après l'import, le workflow reste inactif, `callerIds` reste vide et `callerPolicy` reste `workflowsFromAList`. **Aucune exécution manuelle depuis l'éditeur**, aucune modification, aucun ajout de déclencheur. Ces règles relèvent du MANDAT : l'éditeur ne les impose pas.
4. **RB-17.10.** Kris ré-exporte le workflow importé et le dépose hors de G:, dans un emplacement qu'il désigne. Sur ce fichier, avant toute lecture par un agent : comptage F, V et G+ sans affichage, `pinData` absent ou vide, `staticData` nul.
5. **RB-17.11, comparaison.** `verifier_import.js` doit rendre `identique: true`. Comme il ne compare qu'une partie des réglages, la comparaison est complétée par Read et Grep : nom ; 50 nœuds ; les 4 blocs `credentials` identiques ; **tous** les `settings` égaux à ceux du candidat (dont `availableInMCP`, `saveDataErrorExecution`, `saveManualExecutions`, `executionOrder`) ; `active: false`. ZEUS consigne l'identifiant et la `versionId` n8n.

**Ce que les agents peuvent faire** (GO 3, hors ligne)
- Les comptages et la comparaison complémentaire par Read et Grep.
- **`verifier_import.js` peut être exécuté par DEVOS ou QUALYS** [V statique : il ne charge que `fs`, `path` et `crypto`, n'écrit rien, n'utilise ni réseau ni `process` hors de `argv` et `exit`]. Conditions :
  - Node de référence `780f44f2…` ;
  - `--permission`, avec `--allow-fs-read` limité à l'export et au candidat, et aucun droit d'écriture ;
  - EX-3 v2 à 0 ;
  - sortie complète au journal (elle ne contient que des identifiants et des empreintes).
- C'est un usage nouveau, hors du script de rejeu (SEC-NE-16 §5.3) : je l'autorise ici pour ce seul fichier.

**Non bloquant**
- RN-17.5 : `settings.availableInMCP: true`, hérité du gel (gel l. 1331, candidat l. 1465). Une exécution par le serveur MCP de l'instance est peu probable : le workflow est inactif et son déclencheur est `executeWorkflowTrigger`. Le comportement exact de la version de n8n en cause est [I]. Sa structure peut en revanche y être visible. Recommandation : Kris s'assure que l'accès MCP de l'instance n'est ouvert à aucun agent (R6). Désactiver ce réglage après l'import ne fausse pas `verifier_import.js`, mais doit être consigné comme écart au candidat.
- RN-17.6 : retour arrière de C5, par archivage ou suppression du workflow importé. Il n'a pas d'autre effet, puisque le workflow n'a ni appelant ni activation.

## 7. Verdict global

- **C5 (import en recette) : AUTORISÉ sous conditions.** Les réserves bloquantes RB-17.7 à RB-17.11 s'appliquent, avec l'autorisation explicite de Kris, l'exécution par Kris et les agents hors ligne seulement.
- **C6 (P2-a) : AUTORISÉ sous conditions.** Il faut deux GO distincts de Kris (`callerIds` du gel, puis Cloud), RB-17.1 à RB-17.3 avant et RB-17.4 à RB-17.6 après. C6 ne dépend ni de C5, ni du simulateur, ni de O-2 ou O-6.
- **Rien ne bloque C5 et C6 côté SECURITY.** Restent bloquants pour les étapes suivantes :
  - le simulateur (§2) avant le harnais R4 et B-6 ;
  - R-17.N1, R-17.N3 et O-6 avant `propositions_memoire` en ligne ;
  - O-2 avant V-4 ;
  - V-0 en ligne sur le candidat demandera un GO `callerIds` distinct sur le candidat, et, si le candidat appelle Appels (`QsgMYbHgIoSNeYG2`), la vérification des `callerIds` d'Appels.

**Niveaux de garantie.**
- TECH : l'état inactif et `callerIds` vide (n8n refuse les appelants non listés) ; la garde P2-a et la garde budgétaire (code relu, non exécuté en réel) ; les empreintes ; `--permission` pour `verifier_import.js`.
- MANDAT : aucune exécution manuelle du candidat, l'import dans un nouveau workflow, la non-lecture des textes, le retour arrière de `callerIds`.
- NON VÉRIFIABLE par les agents : le contenu des credentials, l'instance et le comportement MCP de n8n, ainsi que l'absence d'écriture par les sous-workflows appelés, au-delà de la relecture du 28/11.
