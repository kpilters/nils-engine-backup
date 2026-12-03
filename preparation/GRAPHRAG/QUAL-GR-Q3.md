# QUAL-GR-Q3 : campagnes du banc et de la conversation préparées et simulées hors ligne ; coût et report de session

04/12/2026. QUALYS, mission GR-Q3 (M1 de `GR-ESSAIS_suite` §4), mandant ZEUS (D-380). Local, sans envoi : aucun accès à n8n, à une base, au réseau ni à un modèle ; aucun commit ; aucune recherche récursive. Notation : [V] vérifié ici ; [D] déclaré par une pièce ; [I] inféré ; [H] estimation ; [NV] non vérifié. Indépendance fonctionnelle seulement : même compte Windows et même machine que DEVOS. Ce document ne reproduit aucun attendu ni aucun texte du graphe.

## 0. Résultat

| Objet | Statut |
|---|---|
| Campagne du banc `CAMP-GRA-BANC-E01` (13 cas, BC-10 publié non exécuté), réf. `GO_CAMP_GRA_BANC_E01` | **prête** aux conditions de `NOTICE_D3` §4.3, simulée hors ligne sans écart |
| Campagne de conversation `CAMP-GRA-CONV-E01` (GC-01 à GC-11), réf. `GO_CAMP_GRA_CONV_E01` | **projet, non lançable** : trois valeurs à confirmer, deux décisions requises (§4) |
| Banc + trois tours sous l'arrêt de 0,40 USD, coûts estimés d'échec compris | **non démontré sans condition** ; démontré sous les conditions C1 à C3 (§3) |
| Report de session sur trois tours | **vérifié** dans la chaîne outil, appelant et fusion T3 ; report des clés propres au graphe par le conducteur [NV] |
| Fichier daté avant tout tour (BC-10, BC-14, Q1) | écrit et figé (`GR-Q3-L3`, §5) |

Aucun attendu figé n'a été modifié.

## 1. Version et intégrité [V]

Empreintes SHA-256 égales au début et à la fin de la mission.

| Objet | SHA-256 |
|---|---|
| `QUAL-GR-D3c.md` | `6A9AE3D5…91B1FB` (égal au mandat) |
| `D3\candidat_banc_emplacement_modifier.json` | `C57441B6229279D074BC23DC75A0249064F65095BA87EBE8E3E50F838B9C1B98` |
| `D3\cas_banc.json` | `0CDD0E38…6C64FE` (égal au mandat) |
| `D3\releve_banc.js` | `EED721D3…F911CB9` (égal à `QUAL-GR-D3c`) |
| `C8\noeuds\lire_appel_cc1.js`, `sortie_cc2.js` | `275AD9E2…6A9676`, `6444A4B2…F75314` |
| appelant `K2\campagnes\workflow_appelant_campagne.json` | `132EA866…E768D` (référence A) |
| copie d'« Appels » (hors dépôt) | `B84CD50C…E733D9` (référence P) |
| `outils\campagne.ps1`, `campagne_commun.ps1`, `dialoguer.ps1` | `65395530…0617FB`, `69261BD1…E6318B`, `2C531309…7D77E7` |
| `GR-ESSAIS_suite.md` | `2CBB9160…0C6D6137` |
| `GR-06_conversation.md` | `E8F5126D…4BDAF55` |
| `D3\NOTICE_D3.md` | `49FD0743…13CA97C` |
| GR-Q2, GR-Q2-L1, GR-Q2-L2 (hors dépôt, réservés QUALYS) | `5612BBCD…525932`, `F17D9AC6…AA7D8D`, `68CBD9C2…F23A74A` |

**Valeur du candidat** : l'empreinte réelle se termine par `…1B98`, comme dans le mandat et `QUAL-GR-D3c`. `GR-ESSAIS_suite` §4 (M1) écrit `…1C98` : **erreur de recopie dans ce document**, pas un écart du fichier.

Écarts d'empreinte, attendus et sans effet sur ce lot :
- **`GR-06`** n'est plus égal à la référence de GR-Q2 (`491051B7…`), à cause de la note datée d'ATHÉNA sous le §1 (option A, D-376), qui déclare ne réécrire aucun texte. Je n'ai pas comparé l'ancienne version octet par octet. Les messages de la campagne viennent de GR-Q2 figé et lui sont égaux mot pour mot [V].
- **`NOTICE_D3`** n'est plus égale à l'empreinte de `QUAL-GR-D3c` (`88A6A25B…`). Mise à jour attendue de M2 (DEVOS) [I]. La notice ne fait pas partie de l'artefact qualifié ; ses conditions du §4.3 ont été vérifiées sur le code (§2).

## 2. Campagne du banc [V]

Fichier : `C:\NILS\campagnes\_qualys\GR-Q\Q3\CAMP-GRA-BANC-E01.json` (`2DF3F6E3BE5B7B822040CB9DE178CEE58F33AD2E5AF59EBE8981AC2355D54834`).

Paramètres : `ENV-QUALYS` ; `candidat_attendu` `nils.banc.gr-d3@1` ; profil `eteint` à drapeaux vides ; pas de `drapeaux_version_attendue`. Le fichier compte 13 scénarios d'un tour (`message` = identifiant du cas, `prerequis` vides), dans l'ordre de `cas_banc.json`. BC-10 est absent et déclaré « publié non exécuté ». `enveloppe_usd` vaut 0,293, le minimum admis par l'outil pour 13 tours (0,2925 ; 0,315 pour 14).

**Simulation de l'outil** (mode `-SimulationSeule`, rien lu ni écrit, aucun réseau) : 13 tours, estimation 0,143 à 0,351 USD, aucun refus, code 0. Pour un seul cas (`-Scenarios BC-01`) : 1 tour, code 0.

**Simulation de la chaîne** (`q3_sim.js`, 63 réussis, 0 échec) :
- Chaîne jouée : corps du script → « Garde campagne » → « Préparer l'appel » → « Entrée du conducteur » → candidat → « Appels » → « Lire l'appel » et « Sortie » de `C8…` → candidat → « Mesurer ».
- Données : paramètres de fenêtre, tarif et lignes de base inventés.
- Les contrôles du script sont réimplémentés d'après le code et non appelés : `Get-Verification`, `Get-Cout`, `Test-CoutNonMesure`, mise à jour de l'état.

| Groupe | Résultat |
|---|---|
| G1, 8 cas : fichier contre `NOTICE_D3` §4.3 | conforme |
| G2, 15 cas | 13 cas transportés `ok`, sans arrêt d'outil, coût nul et connu, sans texte ; BC-10 envoyé par erreur : refusé par le candidat, sans appel, coût nul |
| G5, 4 cas : tour en erreur | « Mesurer » inscrit un coût **estimé** égal au prévisionnel de l'appelant : P = 3 × (40 000 × tarif d'entrée + 4 000 × tarif de sortie) / 10⁶ |

L'acceptation par l'outil porte sur le transport seul. Le verdict se lit dans `traces_v04.banc_d3`.

Préalables de fenêtre, hors de ce lot : ajouter `CAMP-GRA-BANC-E01` et `CAMP-GRA-CONV-E01` à la table campagne → enveloppe (`ENV-QUALYS`) et à la liste ouverte de l'appelant, avec une échéance de 7 jours au plus. SECURITY doit dire si la table campagne → enveloppe fait partie des « clés de fenêtre » d'O-6 (D-375).

## 3. Coût : banc et trois tours sous l'arrêt de 0,40 USD

Faits [V sur pièce] :
- **Rien de mécanique ne tient 0,50 ni 0,40.** Le plafond de `ENV-QUALYS` dans l'appelant vaut 15 USD (paramètres du dépôt ; valeur en service [NV]). Le cumul de l'enveloppe comprend des campagnes antérieures. Le frein de l'outil (`enveloppe_usd`) vaut par lancement et ne joue qu'**après** le tour qui franchit le seuil. L'arrêt de 0,40 se mesure donc depuis une base relevée avant le premier tour du banc.
- **Un tour réussi du banc coûte 0** (aucune étape de modèle). **Un tour en erreur coûte P.** Le tarif réel de `gpt-6.2-sol` est inconnu dans les pièces [NV ; `DECISIONS.md` l. 3507 le dit aussi].
- Conversation : 0,033 USD par tour observé [D, GR-06 §7.2] ; 0,07 à 0,16 USD pour trois tours [H, GR-ESSAIS].

| Tarif entrée/sortie (USD par million, **hypothèses**) | P | Pire banc, un seul lancement (frein 0,293 et deux erreurs consécutives, énumération exhaustive) | Pire banc + 3 tours à 0,033 |
|---|---|---|---|
| 0,25 / 2 | 0,054 | 0,324 (6 erreurs) | 0,423 |
| 0,5 / 4 | 0,108 | 0,324 (3 erreurs) | 0,423 |
| 1,25 / 10 | 0,27 | 0,54 (2 erreurs) | 0,639 |
| 2,5 / 15 | 0,48 | 0,48 (1 erreur) | 0,579 |

- **Cas nominal** : banc à 0 USD et trois tours de 0,07 à 0,16 USD [H]. Ce cas tient.
- **Avec les échecs estimés, un seul lancement du banc ne tient pas 0,40, quel que soit le tarif.** Le frein minimal de l'outil (0,293) laisse le banc atteindre environ 0,293 + P.

**Démontré sous conditions** (à porter au mandat de fenêtre, M5) :
- **C1 : lancer le banc cas par cas** (`-Scenarios BC-nn`, même fichier et même GO) et **arrêter le banc au premier tour en erreur côté appelant**. Le pire coût du banc vaut alors P.
- **C2 : tarif lu avant la fenêtre** (HÉPHAÏSTOS, lecture seule) et **P ≤ 0,122 USD**, c'est-à-dire 0,12 × tarif d'entrée + 0,012 × tarif de sortie ≤ 0,122.
  - Sur S-A (un seul lancement, obligatoire pour garder la session), l'outil s'arrête après deux erreurs consécutives. Le pire coût vaut 2P + 0,033.
  - Total au pire : 3P + 0,033 ≤ 0,40. La limite de 0,50 tient jusqu'à P ≤ 0,156.
  - Si P dépasse 0,122 : décision de ZEUS avant le banc. Rien n'est ajusté en séance.
- **C3 : relever le cumul de `ENV-QUALYS`** avant le premier tour, puis après chaque lancement. Ne lancer S-A que si le reste vaut au moins 3P + 0,033.

## 4. Conversation et report de session

Projet : `C:\NILS\campagnes\_qualys\GR-Q\Q3\CAMP-GRA-CONV-E01.json` (`F7F630CAFEEEB312A50DF93D79F3D2A869C8BBBE0D3DED0003066DD494D60930`).
- Contenu : sessions S-A à S-F de GR-Q2 §2, onze messages identiques mot pour mot aux messages figés [V, `q3_messages.js`].
- `enveloppe_usd` vaut 0,25, le minimum pour onze tours en E7 ; S-A est lancé seul en E6.
- Simulation de l'outil : S-A seul, 3 tours, estimation 0,033 à 0,081 USD, code 0 ; fichier entier, 11 tours, 0,121 à 0,297 USD, code 0.

**Report de session sur trois tours** [V, G7, 9 cas] :
- L'outil garde un état par scénario dans un lancement : `session_id` constant, `tour_id` de 1 à 3, `session` vide `{}` admise par la garde.
- « Mesurer » rend `session_apres` (fusion T3 du `delta`) et `historique_entree`. L'outil les reporte au tour suivant seulement si `ok` est vrai : un tour en erreur ne perd rien et n'ajoute rien.
- **Limites** :
  1. Une opération de `delta` inconnue de la fusion T3 n'est pas reportée (G7-09). Le report de la question et de l'exercice du graphe (`eos_diagnostic`, `eos_exercice_<secteur>`, GR-06 §2.2) dépend des opérations qu'émet le conducteur `477a9fae…` [NV : copie non fournie].
  2. **La session ne passe pas d'un lancement à l'autre** : elle part toujours vide.

**Décisions requises avant E6** (ZEUS ; pas de modification d'attendu par QUALYS) :
- **D-1, GC-03.** GR-Q2 choisit GC-03a ou GC-03b selon la sortie de GC-02. `campagne.ps1` joue une liste fixe et ne reprend pas une session : aucun outil qualifié ne permet ce choix sans perdre la session. Le projet place GC-03a à titre provisoire. Voies :
  - (a) liste fixe, avec une règle QUALYS datée pour le cas où GC-02 sert l'exercice : tour hors grille, GC-03b non exécuté ;
  - (b) dialogue interactif conduit par Kris avec `dialoguer.ps1` (mode `dialogue`, sans simulation hors ligne ; restriction D-376) ;
  - (c) évolution de l'outil (reprise de session), trop tardive pour le 10/12 [H].
- **D-2, GC-12.** Sa place est conditionnelle (S-B, S-C ou non exécuté) et ne peut pas être fixée d'avance : il n'est pas inclus. Mêmes voies.
- **À confirmer sur le candidat `477a9fae…` relu** : `candidat_attendu` (valeur provisoire volontairement fausse, qui ferait arrêter l'outil au premier tour), profil `redaction` et drapeaux `@5` [I, d'après la garde de l'appelant].

## 5. Fichier daté avant tout tour

`C:\NILS\campagnes\_qualys\GR-Q\Q3\GR-Q3-L3_BC10_BC14_Q1_2026-12-04.md` (`524595C0F3D7CFA7BE1BC5A743712A68C6D096BCAABAFB08BE34848AEFE1A02B`), réservé QUALYS. En substance :
- **BC-10** : le refus du membre non `banc-` est établi hors ligne sur le code. « Appels » le transmet sans le changer ; « Lire l'appel » le refuse (16 formes refusées, 3 admises) ; « Sortie » rend un refus sans contenu, même si des lignes étaient lues.
  - **Non établi** : l'absence de lecture. « Lire l'appel » prépare quand même la requête, et son exécution dépend du routage de `C8…` [NV]. L'égalité avec l'instance publiée n'est pas établie non plus.
  - BC-10 reste publié non exécuté ; aucun accord QUALYS.
- **BC-14** : trois classes (conforme, non établi, non conforme), lues sur `erreur_classe` et l'absence de contenu, sans rejeu ni remplacement. **Non applicable avant la consignation de K-A** ; sans K-A, seul « conforme » compte pour B-e.
- **Q1** : conforme sur 26 cas, 25 sur 26 face à l'attendu figé [D, D-272]. Le cas de remplacement de QF-05 n'est pas produit [NV].
  - La suite à 35 sur 36 (D-275) n'est soldée par aucune décision trouvée. Je ne l'ai pas exécutée : chemin non fourni, et le lancement précédent a réécrit des preuves suivies.
  - « Q1 vert » n'est donc pas démontré.

## 6. Commandes (Node épinglé `C:\NILS\outils-externes\node-v22.22.3\node.exe`)

```
node.exe "<scratchpad>\qualys_q3\q3_sim.js" <appelant> <candidat> <copie Appels> <lire_appel_cc1.js> <sortie_cc2.js> <cas_banc.json> <CAMP-GRA-BANC-E01.json> <CAMP-GRA-CONV-E01.json>
node.exe "<scratchpad>\qualys_q3\q3_messages.js" <CAMP-GRA-CONV-E01.json> <GR-Q2 figé>
outils\campagne.ps1 -Campagne <fichier> -GoRef GO_CAMP_GRA_BANC_E01 -SimulationSeule   (et -Scenarios BC-01 ; conversation : GO_CAMP_GRA_CONV_E01, avec et sans -Scenarios S-A)
```

- `<scratchpad>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad`.
- Empreintes : `q3_sim.js` `9835EA3A…9087059E` ; `q3_messages.js` `E65D133E…C9B4739A`.

## 7. Non exécuté

- n8n, la base, le réseau, un modèle ;
- `campagne.ps1` hors `-SimulationSeule` ; `Envoyer-Tour` (appel réseau) ; `dialoguer.ps1` ;
- les fonctions de `campagne_commun.ps1`, réimplémentées et non appelées ;
- « Lire la réponse » et « Résultats » d'« Appels », déjà couverts par la suite D3 ;
- le routage de `C8…` ; le conducteur `477a9fae…` ; `run_tests_recopie.js` ; le cas de remplacement de QF-05 ;
- le tarif réel ; le cumul réel de `ENV-QUALYS`.

## 8. Prochaine action proposée

1. ZEUS tranche D-1 et D-2 et fait confirmer les valeurs du conducteur. Ensuite, QUALYS fige le fichier de conversation en version 1.
2. HÉPHAÏSTOS lit en M3, en lecture seule, le tarif de `gpt-6.2-sol` et le cumul de `ENV-QUALYS`.
3. SECURITY porte dans S4 les conditions C1 à C3, les noms de campagne dans la table de l'appelant et le statut de BC-10 et de BC-14.
4. Mandat à QUALYS pour Q1 : chemin et empreinte de la suite, cas de remplacement de QF-05.
