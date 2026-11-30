# QUAL-S2b : requalification de l'outillage des campagnes (S2-CAMPAGNES-Q2)

- **Émetteur** : QUALYS. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3, D-079, D-082, D-083. **Statut** : non ajouté au dépôt.
- **Candidat** : `eng/s2-campagnes` @ `ebeb9f91af15cbddd2fda5066d9e6878367062d9`. Avis précédent : `main:preparation/K2/QUAL-S2_relecture_campagnes.md` (candidat `52c5dc0`).
- **Conducteur lu** (forme réelle des sorties) : `eng/q-v041-r2:engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json`, sha256 `715e4388…ef295ca` (identique à la référence D-082).
- **Hors périmètre, non exécuté** : import n8n, webhook réel, nœuds de table et d'authentification, appel LLM ou réseau (hors faux webhook local des tests livrés). Aucun G:, laboratoire, Hermes, MCP. Aucune écriture Git, aucun changement de branche.

## 0. Intégrité

- 19 fichiers (18 du commit `ebeb9f9` + `noeuds/*.js`) : SHA-256 **avant** (copie de travail), **archive** (`git archive ebeb9f9`) et **après** : **identiques**. Branche et HEAD inchangés pendant la qualification (reflog). Seul fichier apparu pendant la qualification : `preparation/K2/SEC-NE-19b_levee.md` (non suivi, SECURITY, sans rapport avec le candidat).
- Repères : `tests_hors_ligne_campagne.js` `cf121baa…0c49`, `noeuds/mesurer.js` `d5bbcc7f…f8a`, `outils/campagne_commun.ps1` `3ef8ed51…7b2`.

## 1. Tests hors ligne (rejoués)

Node v22.22.3, sur l'extraction `git archive ebeb9f9` hors du dépôt : **130 OK, 0 échec, code 0**, deux exécutions (la seconde par une copie QUALYS du script qui conserve les sorties au lieu de les supprimer ; seules les lignes 7 et 366 diffèrent).

**Attendus modifiés (comparaison 6709f32 → ebeb9f9, attendu par attendu)** : aucun attendu métier affaibli. Les changements suivent D-082 (forfait remplacé par une estimation aux bornes ; plafond par campagne remplacé par le plafond d'enveloppe ; « étape non mesurée = inconnu » devient « estimée aux bornes, jamais zéro ») ou le marquage CONT (17 → 12 jouables, demandé par QUAL-S2). Les contrôles de sécurité (jeton, URL, journal sans texte, refus de configuration) sont conservés et plusieurs sont renforcés.
**Défaut de fidélité de test (pour ZEUS et ATHÉNA)** : les attendus E7 et E3 utilisent des entrées dont la forme ne correspond pas au journal réel du conducteur (`trace.haiku_in` au lieu de `haiku_in` toujours présent et mis à 0 par défaut ; champ `parametres` absent des entrées `competence` du conducteur). Voir E3 et E7.

## 2. Écarts de QUAL-S2

Rejeu indépendant du nœud Mesurer (`scratchpad/q2/scripts/mes_q2.js`, entrées synthétiques construites d'après le code du conducteur `715e4388`, messages de garde recopiés du conducteur) et recalcul indépendant des sorties (`recalc_q2.js`).

| Écart | État | Preuve |
|---|---|---|
| C2 embedding sans tarif | **Levé** | Les deux messages réels de la garde (« tarif embedding inconnu », « jetons d'embedding illisibles ») donnent `garde_embedding_non_tarife`, 0,24 estimé, inconnu 1 ; `Test-Interruption` : conversation interrompue, campagne et dialogue poursuivis. |
| C3 tour en erreur | **Levé** | 2 bornes (refus de garde) ou 3 (autre erreur), soit 0,24 ou 0,36 USD ; le conducteur a au plus 2 étapes payantes (rédaction, reprise) : estimation majorante. Bornes 40 000 / 4 000 : la sortie 4 000 est la configuration de recette (vérifiée) ; l'entrée 40 000 est une borne DEVOS déclarée, à confirmer par Kris. |
| C4 modèle rendu | **Levé** | Hors famille `gpt-6.2-sol` : tarif de la table ou inconnu, anomalies `modele_etape_inattendu` et `modele_etape_sans_tarif`. |
| C5 agrégats | **Levé en partie** | Par catégorie, par conversation et latence par type : fournis et **recalculés à l'identique** depuis les fichiers de tour bruts (11 sorties de test). Coût par profil, par type, moyenne et p95 par tour : absents, mais recalculables (chaque tour porte profil, type et coût). |
| C6 estimation EVAL-01 | **Levé** | 558 tours, 6,138 à 15,066 USD ; sans profil : 12 cas, 31 tours par passe, 93 tours, 1,02 à 2,51 USD (recompté par QUALYS sur les fichiers). |
| E3 plan, besoins, paramètres | **Levé en partie** | `journal.plan`, `traces.besoins`, aiguillage : correctement lus (noms conformes au conducteur). `competences[].parametres` : **toujours nul avec le conducteur 715e4388**, qui ne porte pas les paramètres dans `journal.appels` (l'attendu repose sur un champ inventé). Paramètres présents ailleurs seulement avec `selection_v04` (non vérifié sur une sortie réelle). À rattacher à ENG-08. |
| E4 message, latence client, réponse brute | **Levé** | Fichier de tour = `client` (message, passe, scénario, rang, profil, type, latence client) + réponse brute ; message conservé sur un tour en erreur. Réserve mineure : une réponse non JSON n'est pas conservée (`reponse: null`). |
| E5 refusés, complément, bloquants, lecture | **Levé** | Noms conformes au conducteur (`traces.refuses`, `traces.complement`, `traces.bloquants`, `traces.controle_conducteur`, `journal.lecture`). |
| E6 mémoire | Inchangé | À noter, sans effet sur la 2a. |
| E7 `haiku_in` / `haiku_out` | **Non levé sur la forme réelle** | Le conducteur écrit toujours `haiku_in: tokens_in || 0`. Une compétence avec `appels_llm: 2` ou un `modele`, sans jetons, donne **0 USD, catégorie « calculé », aucune anomalie** (rejeu cas B) ; `jetons.entree/sortie` rendus sont ignorés (cas C). Contraire à D-082 (jamais zéro). **Latent** : la garde du conducteur arrête ces tours (erreur, 0,24 estimé) et aucune compétence de l'Alpha en recette ne déclare d'appel modèle (D-083). Correction : traiter `haiku_* = 0` avec `appels_llm > 0` ou `modele` comme « jetons non rendus », et corriger la forme de l'attendu. |
| Nouveau L4 | Mineur | `Get-Centile` rend `null` pour une série d'**une seule** valeur égale à 0 (`-not @(0)` vrai en PowerShell) : synthèse `max 0, p50 null`. Constaté sur 3 sorties de test, sans effet sur des latences réelles. |

## 3. Conditions de la 2a

- **(a) Tarif d'embedding ou reclassement C2** : **remplie par reclassement** (le tarif reste `null` à la livraison). Conséquence à connaître : sans tarif, chaque tour EOS de recherche interrompt sa conversation ; renseigner le tarif reste recommandé.
- **(b) Recalcul par QUALYS depuis les sorties brutes** : **remplie**. Chaque tour conserve la réponse brute du webhook (coût par catégorie et détail, `latence_ms.appelant`, type de tour) et la latence client. QUALYS a recalculé n, p50, p90, p95 et max par type sur les tours aboutis, ainsi que les coûts par catégorie et par conversation, sur 11 sorties : **aucun écart** hors L4.

## 4. Verdict

**Séance 2a (CAMP-INT-01, dialogue de Kris) : ACCEPTÉE**, au périmètre hors ligne vérifié (130/130 rejoués sur extraction, intégrité démontrée, conditions (a) et (b) remplies). L'intégration n8n reste non vérifiée ; c'est l'objet d'INT-01. Les conditions SECURITY (B1, B2, N5) relèvent de SEC-NE-19b. À observer en INT-01 : un refus de `calendrier` porte-t-il son `modele` (D-083).

**CAMP-EVAL-01 : REFUSÉE**, toujours non évaluable. Liste confirmée et complétée :
1. **ENG-08 (E1)** : chiffres citables avec valeur, unité et source dans les sorties. Y ajouter les paramètres des appels de compétence (E3).
2. **E2** : liaison au profil `SYNTH-G0x` (étape 14). Le refus de `-InclurePrerequis` est en place (vérifié).
3. **SC-01 à SC-40** rédigés par QUALYS après K2-6 et figés sous empreinte, avec le **reclassement des 5 SC à `calendrier`** (§3.3 de QUAL-S2).
4. **E7** corrigé avant tout branchement d'une compétence modèle (ENG-07 en réserve).
5. L4 et l'agrégat de coût par profil et par type : recommandés, pas bloquants.

Le marquage CONT est levé : les 12 cas jouables ont été vérifiés.

**Indépendance** : même compte Windows que DEVOS ; séparation fonctionnelle seulement. Pour EVAL-01, il faut un jeu SC neuf, figé au moment de la recette et tenu hors de portée du développement (à arrêter avec SECURITY).

## 5. Reproduction

- `git archive ebeb9f9 | tar -x -C <extraction>` puis `C:\NILS\outils-externes\node-v22.22.3\node.exe <extraction>\preparation\K2\campagnes\tests_hors_ligne_campagne.js`.
- `node <scratchpad>\q2\scripts\mes_q2.js <extraction>\preparation\K2\campagnes\noeuds\mesurer.js` (cas B et C : E7 ; E et F : C2).
- `node <scratchpad>\q2\scripts\recalc_q2.js <sortie de campagne>` (recalcul depuis les fichiers de tour, comparaison à `synthese.json`).
- L4 : `. outils\campagne_commun.ps1; Get-Centile ([double[]]@(0)) 0.5` rend vide.
- Scripts QUALYS (hors dépôt) : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\q2\scripts\`.
